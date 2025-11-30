import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { subscribeSchema, paystackVerifySchema, type Product } from "@shared/schema";
import { getUncachableSendGridClient } from "./sendgrid";
import { getMappedImages } from "./imageMapping";
import path from 'path';
import fs from 'fs';

// Flutterwave import
import Flutterwave from 'flutterwave-node-v3';

const SHOP_ID = process.env.SHOP_ID || "12172669";

function cleanDescription(text: string): string {
  if (!text) return '';
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractColorOptionType(variantTitle: string): string | undefined {
  if (!variantTitle) return undefined;
  const title = variantTitle.toLowerCase();
  const optionTypes = ['drawstring', 'button', 'buttons', 'text', 'clothes', 'clothing', 'garment', 'print', 'label', 'strap', 'band', 'trim', 'pocket', 'collar', 'cuff'];
  for (const optionType of optionTypes) {
    if (title.includes(optionType)) {
      return optionType.charAt(0).toUpperCase() + optionType.slice(1);
    }
  }
  return undefined;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(express.json());

  const flw = new Flutterwave(
    process.env.FLW_PUBLIC_KEY || '',
    process.env.FLW_SECRET_KEY || ''
  );

  app.get("/api/test", (_req, res) => {
    res.json({ message: "Backend running" });
  });

  app.get('/.well-known/apple-developer-merchantid-domain-association', (req, res) => {
    const __filename = new URL(import.meta.url).pathname;
    const __dirname = path.dirname(__filename);
    const filePath = path.join(__dirname, '../.well-known/apple-developer-merchantid-domain-association');
    if (fs.existsSync(filePath)) {
      res.set('Content-Type', 'text/plain');
      res.send(fs.readFileSync(filePath, 'utf8'));
    } else {
      res.status(404).send('File missing');
    }
  });

  // Optimized product fetching with caching
  const productCache: { data: Product[]; timestamp: number } = { data: [], timestamp: 0 };
  const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  app.get("/api/printify-products", async (_req, res) => {
    try {
      const now = Date.now();
      if (productCache.timestamp && now - productCache.timestamp < CACHE_TTL) {
        return res.json(productCache.data);
      }

      const apiKey = process.env.PRINTIFY_API_KEY;
      if (!apiKey) return res.status(500).json({ error: "Printify API key not configured" });

      const response = await fetch(
        `https://api.printify.com/v1/shops/${SHOP_ID}/products.json`,
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error(`Printify API error: ${response.statusText}`);

      const data = await response.json();
      const products: Product[] = data.data?.map((item: any) => {
        const baseProductImages = (item.images || []).map((img: any) => {
          if (typeof img === 'string') return img;
          if (img.src) return img.src;
          if (img.url) return img.url;
          return null;
        }).filter(Boolean) || [];

        const mappedImages = getMappedImages(item.title || '', item.id?.toString());
        const productImages = mappedImages ? mappedImages : baseProductImages;

        return {
          id: item.id.toString(),
          provider: 'printify' as const,
          title: item.title || 'Untitled Product',
          description: cleanDescription(item.description || ''),
          images: productImages.length > 0 ? productImages : [],
          variants: item.variants?.map((v: any) => ({
            id: v.id.toString(),
            title: v.title || 'Default',
            price: (v.price || 0) / 100,
            compareAtPrice: ((v.price || 0) / 100) * 4,
            currency: 'USD',
            size: v.options?.size,
            color: v.options?.color,
            colorHex: v.options?.color_hex,
            inStock: true,
          })) || [],
          price: (item.variants?.[0]?.price || 0) / 100,
          compareAtPrice: ((item.variants?.[0]?.price || 0) / 100) * 4,
          currency: 'USD',
          isFeatured: false,
        };
      }) || [];

      productCache.data = products;
      productCache.timestamp = now;
      res.json(products);
    } catch (error: any) {
      console.error('Printify error:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch Printify products' });
    }
  });

  app.post("/api/subscribe", async (req, res) => {
    try {
      const validatedData = subscribeSchema.parse(req.body);
      const { client, fromEmail } = await getUncachableSendGridClient();

      await client.send({
        to: validatedData.email,
        from: fromEmail,
        subject: 'Welcome to MODE ÉLARGIE',
        text: 'Thank you for subscribing to MODE ÉLARGIE! Stay tuned for exclusive offers and new collections.',
        html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;"><h1>Welcome to MODE ÉLARGIE</h1><p>Thank you for subscribing!</p></div>`,
      });

      res.json({ success: true, message: 'Successfully subscribed' });
    } catch (error: any) {
      console.error('Subscribe error:', error);
      res.status(500).json({ error: error.message || 'Failed to subscribe' });
    }
  });

  app.post("/api/paystack/verify", async (req, res) => {
    try {
      const validatedData = paystackVerifySchema.parse(req.body);
      const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

      if (!paystackSecretKey) {
        return res.status(500).json({ error: "Paystack secret key not configured" });
      }

      const verifyResponse = await fetch(
        `https://api.paystack.co/transaction/verify/${validatedData.reference}`,
        {
          headers: {
            'Authorization': `Bearer ${paystackSecretKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!verifyResponse.ok) throw new Error('Payment verification failed');
      const verifyData = await verifyResponse.json();

      if (verifyData.data.status !== 'success') {
        return res.status(400).json({ error: 'Payment not successful' });
      }

      try {
        const { client, fromEmail } = await getUncachableSendGridClient();
        const itemsList = validatedData.items
          .map(item => `- ${item.title} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`)
          .join('\n');

        await client.send({
          to: validatedData.email,
          from: fromEmail,
          subject: 'Order Confirmation - MODE ÉLARGIE',
          text: `Thank you for your order!\n\n${itemsList}\n\nTotal: $${validatedData.amount.toFixed(2)}`,
          html: `<div style="font-family: Arial, sans-serif;"><h1>Order Confirmed</h1><p>Thank you!</p></div>`,
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }

      res.json({ 
        success: true, 
        message: 'Payment verified successfully',
        transaction: verifyData.data 
      });
    } catch (error: any) {
      console.error('Paystack verify error:', error);
      res.status(500).json({ error: error.message || 'Payment verification failed' });
    }
  });

  app.get("/api/flutterwave/verify", async (req, res) => {
    try {
      const { tx_ref, status, transaction_id, email, amount, items, shippingInfo } = req.query;

      if (status !== 'successful' || !transaction_id) {
        return res.status(400).json({ error: 'Payment not successful' });
      }

      if (!process.env.FLW_SECRET_KEY) {
        return res.status(500).json({ error: "Flutterwave secret key not configured" });
      }

      const verifyResponse = await flw.Transaction.verify({ id: Number(transaction_id) });

      if (verifyResponse.status !== 'success' || verifyResponse.data.status !== 'successful') {
        return res.status(400).json({ error: 'Payment verification failed' });
      }

      try {
        const { client, fromEmail } = await getUncachableSendGridClient();
        const customerEmail = email || verifyResponse.data.customer?.email || 'customer@example.com';

        await client.send({
          to: customerEmail as string,
          from: fromEmail,
          subject: 'Order Confirmation - MODE ÉLARGIE',
          text: `Thank you for your order!`,
          html: `<div style="font-family: Arial, sans-serif;"><h1>Order Confirmed</h1><p>Thank you!</p></div>`,
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }

      res.json({ 
        success: true, 
        message: 'Payment verified successfully',
        transaction: verifyResponse.data 
      });
    } catch (error: any) {
      console.error('Flutterwave verify error:', error);
      res.status(500).json({ error: error.message || 'Payment verification failed' });
    }
  });

  app.post("/api/flutterwave/webhook", (req, res) => {
    const signature = req.headers['verif-hash'] as string;
    const expectedSignature = process.env.FLW_SECRET_KEY || '';

    if (signature !== expectedSignature) {
      return res.status(401).send('Unauthorized');
    }

    console.log('Flutterwave webhook received:', req.body);
    res.status(200).send('OK');
  });

  app.get("/api/products", async (_req, res) => {
    try {
      const [printifyRes] = await Promise.allSettled([
        fetch(`http://localhost:5000/api/printify-products`),
      ]);

      const allProducts: Product[] = [];

      if (printifyRes.status === 'fulfilled' && printifyRes.value.ok) {
        const data = await printifyRes.value.json();
        if (Array.isArray(data)) allProducts.push(...data);
      }

      res.json(allProducts);
    } catch (error: any) {
      console.error('Products error:', error);
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  app.get("/api/currency-rates", async (_req, res) => {
    try {
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();

      res.json({
        USD: 1,
        NGN: data.rates.NGN || 1600,
        EUR: data.rates.EUR || 0.92,
        GBP: data.rates.GBP || 0.79,
      });
    } catch (error: any) {
      res.json({ USD: 1, NGN: 1600, EUR: 0.92, GBP: 0.79 });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
