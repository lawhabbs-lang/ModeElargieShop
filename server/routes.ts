import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { subscribeSchema, paystackVerifySchema, type Product } from "@shared/schema";
import { getUncachableSendGridClient } from "./sendgrid";
import path from 'path';
import fs from 'fs';
const SHOP_ID = process.env.SHOP_ID || "12172669";

export async function registerRoutes(app: Express): Promise<Server> {

  // Test endpoint
  app.get("/api/test", (_req, res) => {
    res.json({ message: "Backend running" });
  });
  // Serve Apple Pay verification file (bulletproof for Replit)
  app.get('/.well-known/apple-developer-merchantid-domain-association', (req, res) => {
    const __filename = new URL(import.meta.url).pathname;
    const __dirname = path.dirname(__filename);
    const filePath = path.join(__dirname, '../.well-known/apple-developer-merchantid-domain-association');
    if (fs.existsSync(filePath)) {
      res.set('Content-Type', 'text/plain');
      res.send(fs.readFileSync(filePath, 'utf8'));
    } else {
      res.status(404).send('File missing—check .well-known folder');
    }
  });
  // Fetch Printify products
  app.get("/api/printify-products", async (_req, res) => {
    try {
      const apiKey = process.env.PRINTIFY_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Printify API key not configured" });
      }

      const response = await fetch(
        `https://api.printify.com/v1/shops/${SHOP_ID}/products.json`,
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Printify API error: ${response.statusText}`);
      }

      const data = await response.json();

      const products: Product[] = data.data?.map((item: any) => ({
        id: item.id.toString(),
        provider: 'printify' as const,
        title: item.title || 'Untitled Product',
        description: item.description || '',
        images: item.images?.map((img: any) => img.src) || [],

        variants: item.variants?.map((v: any) => ({
          id: v.id.toString(),
          title: v.title || 'Default',
          price: (v.price || 0) / 100, // Printify uses cents
          currency: 'USD',
          options: {
            size: v.options?.size,
            color: v.options?.color,
          }
        })) || [],

        price: item.variants?.[0] ? (item.variants[0].price || 0) / 100 : 0,
        currency: 'USD',
      })) || [];


      res.json(products);
    } catch (error: any) {
      console.error('Printify API error:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch Printify products' });
    }
  });

  // Fetch Printful products
  app.get("/api/printful-products", async (_req, res) => {
    try {
      const apiKey = process.env.PRINTFUL_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Printful API key not configured" });
      }

      console.log('Printful API key loaded:', apiKey ? `pf_...${apiKey.slice(-6)}` : 'MISSING');

      const response = await fetch('https://api.printful.com/store/products', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Printful API error: ${response.statusText}`);
      }

      const data = await response.json();

      if (!data.result || data.result.length === 0) {
        return res.json([]);
      }

      // Fetch full details for each summary (parallel, fast)
      const fullPromises = data.result.map(async (summary: any) => {
        const fullResponse = await fetch(`https://api.printful.com/store/products/${summary.id}`, {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        });
        if (!fullResponse.ok) {
          console.error('Full fetch failed for ID:', summary.id);
          return null;
        }
        const fullJson = await fullResponse.json();
        if (fullJson.code !== 200 || !fullJson.result) {
          return null;
        }
        return fullJson;
      });

      const fullData = await Promise.all(fullPromises);
      const validFull = fullData.filter((item: any) => item !== null);

      const products: Product[] = validFull.map((item: any) => {
        const syncProduct = item.result.sync_product || {};
        const syncVariants = item.result.sync_variants || [];
        const firstVariant = syncVariants[0] || {};
        const productImages = [
          ...(syncProduct.files?.map((f: any) => f.url) || []),
          ...(firstVariant.files?.map((f: any) => f.url) || []),
          ...(syncProduct.thumbnail_url ? [syncProduct.thumbnail_url] : []),
        ].filter(Boolean);

        return {
          id: syncProduct.id.toString(),
          provider: 'printful' as const,
          title: syncProduct.name || 'Untitled Product',
          description: syncProduct.description || '',
          images: productImages,
          variants: syncVariants.map((v: any) => ({
            id: v.id.toString(),
            title: v.name || 'Default',
            price: parseFloat(v.retail_price || '0'),
            currency: 'USD',
          })),
          price: parseFloat(firstVariant.retail_price || '0'),
          currency: 'USD',
        };
      });

      // Fallback for failed fetches (use summary)
      const failedSummaries = data.result.filter((summary: any) => !validFull.some((f: any) => f.result.sync_product?.id === summary.id));
      const fallbackProducts = failedSummaries.map((summary: any) => ({
        id: summary.id.toString(),
        provider: 'printful' as const,
        title: summary.name || 'Untitled Product',
        description: '',
        images: [summary.thumbnail_url].filter(Boolean),
        variants: [{
          id: summary.id.toString(),
          title: 'Default',
          price: 0,
          currency: 'USD',
        }],
        price: 0,
        currency: 'USD',
      }));

      res.json([...products, ...fallbackProducts]);
    } catch (error: any) {
      console.error('Printful API error:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch Printful products' });
    }
  });

  // Fetch ShineOn products
  app.get("/api/shineon-products", async (_req, res) => {
    try {
      const apiKey = process.env.SHINEON_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "ShineOn API key not configured" });
      }

      const response = await fetch('https://api.shineon.com/v1/skus', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('ShineOn API full error response:', errorText);
        throw new Error(`ShineOn API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const productList = Array.isArray(data.skus) ? data.skus : [];

      // Manual override for store-facing product titles and retail prices
      const titleMap: Record<string, string> = {
        'SO-15026480': 'Boxed W/ LED Luxury Openwork Watch',
        'SO-15026485': 'Black Chronograph Watch w/ Mahogany Luxury Box',
      };

      const priceMap: Record<string, number> = {
        'SO-15026480': 149.95,
        'SO-15026485': 89.95,
      };

      const products: Product[] = productList.map((item: any) => {
        const imageSources = [
          item.artwork?.artwork_optimized_src_url,
          item.artwork?.artwork_th_src_url,
        ].filter(Boolean);

        const sku = item.sku?.toString() || item.sku_id?.toString() || '';
        const priceValue = priceMap[sku] || parseFloat(item.base_cost || '0') * 2.5;

        return {
          id: sku || Math.random().toString(),
          provider: 'shineon' as const,
          title: titleMap[sku] || item.variant_title || item.product_title || item.title || 'Untitled Product',
          description: item.description || '',
          images: imageSources.length > 0 ? imageSources : ['https://via.placeholder.com/300x300?text=No+Image'],
          variants: [{
            id: sku || '1',
            title: item.variant_title || item.title || 'Default',
            price: priceValue,
            currency: 'USD',
          }],
          price: priceValue,
          currency: 'USD',
        };
      });

      res.json(products);
    } catch (error: any) {
      console.error('ShineOn API error:', error);
      res.json([]); // Fallback empty array, 200 OK
    }
  });

  // Combined products endpoint
  app.get("/api/products", async (_req, res) => {
    try {
      const [printifyRes, printfulRes, shineonRes] = await Promise.allSettled([
        fetch(`http://localhost:5000/api/printify-products`),
        fetch(`http://localhost:5000/api/printful-products`),
        fetch(`http://localhost:5000/api/shineon-products`),
      ]);

      const allProducts: Product[] = [];

      if (printifyRes.status === 'fulfilled' && printifyRes.value.ok) {
        const data = await printifyRes.value.json();
        if (Array.isArray(data)) allProducts.push(...data);
      }

      if (printfulRes.status === 'fulfilled' && printfulRes.value.ok) {
        const data = await printfulRes.value.json();
        if (Array.isArray(data)) allProducts.push(...data);
      }

      if (shineonRes.status === 'fulfilled' && shineonRes.value.ok) {
        const data = await shineonRes.value.json();
        if (Array.isArray(data)) allProducts.push(...data);
      }

      res.json(allProducts);
    } catch (error: any) {
      console.error('Combined products error:', error);
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  // Email subscription endpoint
  app.post("/api/subscribe", async (req, res) => {
    try {
      const validatedData = subscribeSchema.parse(req.body);

      const { client, fromEmail } = await getUncachableSendGridClient();

      await client.send({
        to: validatedData.email,
        from: fromEmail,
        subject: 'Welcome to MODE ÉLARGIE',
        text: 'Thank you for subscribing to MODE ÉLARGIE! Stay tuned for exclusive offers and new collections.',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #1a0933; font-family: Georgia, serif;">Welcome to MODE ÉLARGIE</h1>
            <p>Thank you for subscribing to our newsletter!</p>
            <p>You'll be the first to know about:</p>
            <ul>
              <li>New collection launches</li>
              <li>Exclusive discounts and offers</li>
              <li>Fashion tips and trends</li>
            </ul>
            <p style="color: #666;">Stay stylish,<br>The MODE ÉLARGIE Team</p>
          </div>
        `,
      });

      res.json({ success: true, message: 'Successfully subscribed' });
    } catch (error: any) {
      console.error('Subscribe error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid email address' });
      }
      res.status(500).json({ error: error.message || 'Failed to subscribe' });
    }
  });

  // Paystack payment verification
  app.post("/api/paystack/verify", async (req, res) => {
    try {
      const validatedData = paystackVerifySchema.parse(req.body);
      const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

      if (!paystackSecretKey) {
        return res.status(500).json({ error: "Paystack secret key not configured" });
      }

      // Verify payment with Paystack
      const verifyResponse = await fetch(
        `https://api.paystack.co/transaction/verify/${validatedData.reference}`,
        {
          headers: {
            'Authorization': `Bearer ${paystackSecretKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!verifyResponse.ok) {
        throw new Error('Payment verification failed');
      }

      const verifyData = await verifyResponse.json();

      if (verifyData.data.status !== 'success') {
        return res.status(400).json({ error: 'Payment not successful' });
      }

      // Send confirmation email via SendGrid
      try {
        const { client, fromEmail } = await getUncachableSendGridClient();

        const itemsList = validatedData.items
          .map(item => `- ${item.title} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`)
          .join('\n');

        await client.send({
          to: validatedData.email,
          from: fromEmail,
          subject: 'Order Confirmation - MODE ÉLARGIE',
          text: `Thank you for your order!\n\nOrder Details:\n${itemsList}\n\nTotal: $${validatedData.amount.toFixed(2)}\n\nShipping to:\n${validatedData.shippingInfo.address}\n${validatedData.shippingInfo.city}, ${validatedData.shippingInfo.state}\n${validatedData.shippingInfo.country}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h1 style="color: #1a0933; font-family: Georgia, serif;">Order Confirmation</h1>
              <p>Thank you for your order!</p>
              <h2>Order Details:</h2>
              <ul>
                ${validatedData.items.map(item => 
                  `<li>${item.title} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</li>`
                ).join('')}
              </ul>
              <p><strong>Total: $${validatedData.amount.toFixed(2)}</strong></p>
              <h3>Shipping Address:</h3>
              <p>
                ${validatedData.shippingInfo.name}<br>
                ${validatedData.shippingInfo.address}<br>
                ${validatedData.shippingInfo.city}, ${validatedData.shippingInfo.state}<br>
                ${validatedData.shippingInfo.country}
              </p>
              <p style="color: #666;">We'll process your order shortly and send you tracking information.</p>
              <p style="color: #666;">Thank you for shopping with MODE ÉLARGIE!</p>
            </div>
          `,
        });
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // Don't fail the request if email fails
      }

      res.json({ 
        success: true, 
        message: 'Payment verified successfully',
        transaction: verifyData.data 
      });
    } catch (error: any) {
      console.error('Paystack verify error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid request data' });
      }
      res.status(500).json({ error: error.message || 'Payment verification failed' });
    }
  });

  // Currency rates endpoint (using exchangerate-api.com)
  app.get("/api/currency-rates", async (_req, res) => {
    try {
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');

      if (!response.ok) {
        throw new Error('Failed to fetch currency rates');
      }

      const data = await response.json();

      res.json({
        USD: 1,
        NGN: data.rates.NGN || 1600,
        EUR: data.rates.EUR || 0.92,
        GBP: data.rates.GBP || 0.79,
      });
    } catch (error: any) {
      console.error('Currency rates error:', error);
      // Return fallback rates
      res.json({
        USD: 1,
        NGN: 1600,
        EUR: 0.92,
        GBP: 0.79,
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
  }