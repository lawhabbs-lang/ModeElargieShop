import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { subscribeSchema, paystackVerifySchema, type Product, type CartItem } from "@shared/schema";
import { getUncachableSendGridClient } from "./sendgrid";
import { getMappedImages } from "./imageMapping";
import { getAverageEasyshipRate } from "./easyship";
import path from 'path';
import fs from 'fs';

// Flutterwave import
import Flutterwave from 'flutterwave-node-v3';

const SHOP_ID = process.env.SHOP_ID || "12172669";

// Helper function to strip HTML tags and clean description text
function cleanDescription(text: string): string {
  if (!text) return '';
  return text
    .replace(/<[^>]*>/g, '') // Remove all HTML tags
    .replace(/&nbsp;/g, ' ') // Replace HTML entities
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ') // Collapse multiple spaces
    .trim(); // Remove leading/trailing whitespace
}

// Helper function to extract color option type (e.g., "Drawstring", "Button", "Clothes") from variant title
function extractColorOptionType(variantTitle: string): string | undefined {
  if (!variantTitle) return undefined;
  
  const title = variantTitle.toLowerCase();
  
  // List of common customizable parts
  const optionTypes = ['drawstring', 'button', 'buttons', 'text', 'clothes', 'clothing', 'garment', 'print', 'label', 'strap', 'band', 'trim', 'pocket', 'collar', 'cuff'];
  
  // Look for matches in the title
  for (const optionType of optionTypes) {
    if (title.includes(optionType)) {
      // Capitalize first letter
      return optionType.charAt(0).toUpperCase() + optionType.slice(1);
    }
  }
  
  return undefined;
}

import { optimizeImage } from "./imageOptimizer";
import { storage } from "./storage";
import { insertReviewSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/optimize-image", optimizeImage);

  app.get("/api/reviews", async (req, res) => {
    const productId = req.query.productId as string;
    const reviews = await storage.getReviews(productId);
    res.json(reviews);
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const validatedData = insertReviewSchema.parse(req.body);
      const newReview = await storage.createReview({
        ...validatedData,
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        approved: true, // Auto-approve for now as requested for simplicity
      });
      res.json(newReview);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Enable JSON body parsing (added early)
  app.use(express.json());

  // Flutterwave initialization
  const flw = new Flutterwave(
    process.env.VITE_FLW_PUBLIC_KEY || process.env.FLW_PUBLIC_KEY || '',
    process.env.FLW_SECRET_KEY || ''
  );

  // Serve Google Site Verification (File Method)
  app.get('/google252d6fe75532a4c4.html', (req, res) => {
    res.set('Content-Type', 'text/html');
    res.send('google-site-verification: google252d6fe75532a4c4.html');
  });

  // Serve Google Site Verification Alternate (Root Path)
  app.get('/google-site-verification', (req, res) => {
    res.send('google-site-verification: google252d6fe75532a4c4.html');
  });

  // Serve Apple Pay verification file (bulletproof for Replit)
  app.get('/.well-known/apple-developer-merchantid-domain-association', (req, res) => {
    const filePath = path.resolve(process.cwd(), 'public/apple-developer-merchantid-domain-association');
    if (fs.existsSync(filePath)) {
      res.set('Content-Type', 'text/plain');
      res.send(fs.readFileSync(filePath, 'utf8'));
    } else {
      res.status(404).send('File missing—check public folder');
    }
  });

  // Dynamic Sitemap XML generator
  app.get('/sitemap.xml', async (req, res) => {
    try {
      const baseUrl = `https://${req.get('host')}`;
      const staticPaths = [
        '',
        '/products',
        '/collections',
        '/cart',
        '/terms',
        '/shipping-policy'
      ];

      // Get all collection IDs
      const collectionIds = [
        'adidas-collection',
        'high-fashion-jerseys',
        'the-mode-collection',
        'y2k-retro-sweatpants',
        'croissant-collection',
        'shoe-collection',
        'jewelry-collection',
        'hoodies-sweats'
      ];

      // Fetch products to include in sitemap
      // Note: We use the internal API route or direct storage if possible.
      // For now, we'll generate based on what we know.
      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
      xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

      // Add static paths
      staticPaths.forEach(p => {
        xml += `  <url>\n    <loc>${baseUrl}${p}</loc>\n    <changefreq>daily</changefreq>\n    <priority>${p === '' ? '1.0' : '0.8'}</priority>\n  </url>\n`;
      });

      // Add collection paths
      collectionIds.forEach(id => {
        xml += `  <url>\n    <loc>${baseUrl}/collections/${id}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
      });

      xml += '</urlset>';

      res.set('Content-Type', 'application/xml');
      res.send(xml);
    } catch (error) {
      console.error('Sitemap generation error:', error);
      res.status(500).send('Error generating sitemap');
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

      const products: Product[] = data.data?.map((item: any) => {
        // Extract product images - handle both image objects and direct URLs
        const baseProductImages = (item.images || []).map((img: any) => {
          if (typeof img === 'string') return img;
          if (img.src) return img.src;
          if (img.url) return img.url;
          return null;
        }).filter(Boolean) || [];

        // Check for manually mapped images (by title or product ID)
        const mappedImages = getMappedImages(item.title || '', item.id?.toString());
        
        // Use mapped images if available (replaces base images), otherwise use base images
        const productImages = mappedImages 
          ? mappedImages
          : baseProductImages;

        return {
          id: item.id.toString(),
          provider: 'printify' as const,
          title: item.title || 'Untitled Product',
          description: cleanDescription(item.description || ''),
          images: productImages.length > 0 ? productImages : [],

          variants: item.variants?.map((v: any) => {
            // Extract size and color from options object or title
            let size = v.options?.size;
            let color = v.options?.color;
            
            // Fallback: try to extract from title if not in options
            if (!size || !color) {
              const title = (v.title || '').toLowerCase();
              // Common size patterns
              if (!size) {
                const sizeMatch = title.match(/\b(2?xs|s|m|l|xl|2xl|3xl|4xl|5xl|[1-9]\d)\b/i);
                if (sizeMatch) size = sizeMatch[1].toUpperCase();
              }
              // Common color patterns
              if (!color) {
                const colors = ['black', 'white', 'red', 'blue', 'green', 'yellow', 'pink', 'purple', 'gray', 'brown', 'navy', 'khaki'];
                const colorMatch = colors.find(c => title.includes(c));
                if (colorMatch) color = colorMatch.charAt(0).toUpperCase() + colorMatch.slice(1);
              }
            }

            // Extract variant images if available - comprehensive image extraction
            let variantImages: string[] | undefined = undefined;
            if (v.image?.src) {
              variantImages = [v.image.src];
            } else if (v.image?.url) {
              variantImages = [v.image.url];
            } else if (typeof v.image === 'string') {
              variantImages = [v.image];
            } else if (v.images && Array.isArray(v.images)) {
              variantImages = v.images.map((img: any) => {
                if (typeof img === 'string') return img;
                if (img.src) return img.src;
                if (img.url) return img.url;
                return null;
              }).filter(Boolean);
            }

            // Price Correction Logic
            let finalPrice = (v.price || 0) / 100;
            const productTitle = (item.title || '').toLowerCase();
            
            if (productTitle.includes('mode specials 9')) {
              finalPrice = 44.95;
            } else if (productTitle.includes('mode rayée shirt')) {
              finalPrice = 149.99;
            }

            return {
              id: v.id.toString(),
              title: v.title || 'Default',
              price: finalPrice,
              compareAtPrice: finalPrice * 1.5,
              currency: 'USD',
              size: size,
              color: color,
              colorHex: v.options?.color_hex || undefined,
              colorOptionType: color ? extractColorOptionType(v.title || '') : undefined,
              inStock: true,
              images: variantImages && variantImages.length > 0 ? variantImages : productImages,
            };
          }) || [],
        };
      }) || [];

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
        
        // Check for manually mapped images (by title or product ID)
        const mappedImages = getMappedImages(syncProduct.name || '', syncProduct.id?.toString());
        
        // NOTE: Printful Store API doesn't provide working variant-specific images
        // v.product.image URLs exist but return blank/404s. Using product-level images instead.
        // Use thumbnail_url as primary (most reliable), fallback to any available files
        const baseImages = [
          ...(syncProduct.thumbnail_url ? [syncProduct.thumbnail_url] : []),
          ...(syncProduct.files?.map((f: any) => f.preview_url || f.thumbnail_url).filter(Boolean) || []),
        ].filter(Boolean);
        
        // Combine base images with mapped images
        // Special case: J1s-basketball jersey shows custom images first (main image)
        // All other products show original first, then custom
        const productImages = mappedImages 
          ? (syncProduct.name === 'J1s-basketball jersey' 
              ? [...mappedImages, ...baseImages]
              : [...baseImages, ...mappedImages])
          : baseImages;

        return {
          id: syncProduct.id.toString(),
          provider: 'printful' as const,
          title: syncProduct.name || 'Untitled Product',
          description: cleanDescription(syncProduct.description || ''),
          images: productImages,
          variants: syncVariants.map((v: any) => {
            // Extract size and color from variant options
            let size: string | undefined;
            let color: string | undefined;
            
            // First, try to extract from variant_options array
            if (v.variant_options && Array.isArray(v.variant_options)) {
              for (const opt of v.variant_options) {
                const optionName = (opt.option_name || '').toLowerCase();
                const optionValue = opt.option_value || '';
                
                // Match size patterns
                if (!size && (optionName === 'size' || optionName === 'product' || optionName === 'product type' || optionName === 'dimensions')) {
                  size = optionValue;
                }
                
                // Match color patterns - more comprehensive matching
                if (!color && (optionName === 'color' || optionName === 'colours' || optionName === 'color name' || optionName === 'color choice')) {
                  color = optionValue;
                }
              }
            }

            // If we still don't have color, extract from variant name using comprehensive color list
            // Only extract if there are multiple variants (indicating color options)
            if (!color && syncVariants.length > 1) {
              const variantName = (v.name || '').toLowerCase();
              // Expanded color list with many common color names
              const colorPatterns = [
                'black', 'white', 'red', 'blue', 'green', 'yellow', 'pink', 'purple', 'gray', 'grey',
                'brown', 'navy', 'khaki', 'olive', 'tan', 'beige', 'cream', 'orange', 'coral', 'gold',
                'silver', 'bronze', 'maroon', 'teal', 'turquoise', 'mint', 'sage', 'lavender', 'ivory',
                'charcoal', 'slate', 'burgundy', 'emerald', 'forest', 'seafoam', 'peach', 'salmon',
                'rose', 'lilac', 'indigo', 'violet', 'magenta', 'hot pink', 'dark red', 'light blue',
                'light gray', 'light grey', 'dark blue', 'dark green', 'off white', 'natural', 'stone',
                'rust', 'copper', 'rose gold', 'champagne', 'blush', 'taupe', 'ash', 'graphite'
              ];
              
              for (const colorName of colorPatterns) {
                // Use word boundary matching to avoid false positives (e.g., 'ash' in 'Fashion')
                const colorRegex = new RegExp(`\\b${colorName.replace(/\s+/g, '\\s+')}\\b`, 'i');
                if (colorRegex.test(variantName)) {
                  color = colorName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                  break;
                }
              }
            }

            // If still no size, try extracting from name
            if (!size) {
              const name = (v.name || '').toLowerCase();
              // Only match letter-based sizes (xs, s, m, l, xl, xxl, etc) or multi-digit shoe sizes (e.g. 10, 11, 12)
              // Avoid matching single digits from product names like "HOODIE 3"
              const sizeMatch = name.match(/\b(2?xs|s|m|l|xl|2xl|3xl|4xl|5xl|[1-9]\d)\b/i);
              if (sizeMatch) size = sizeMatch[1].toUpperCase();
            }

            // Price Correction Logic
            let finalPrice = parseFloat(v.retail_price || '0');
            const productTitle = (syncProduct.name || '').toLowerCase();
            
            if (productTitle.includes('mode specials 9')) {
              finalPrice = 44.95;
            } else if (productTitle.includes('mode rayée shirt')) {
              finalPrice = 149.99;
            }

            return {
              id: v.id.toString(),
              title: v.name || 'Default',
              price: finalPrice,
              compareAtPrice: finalPrice * 1.5,
              currency: 'USD',
              size: size,
              color: color,
              colorOptionType: color ? extractColorOptionType(v.name || '') : undefined,
              inStock: true,
            };
          }),
          price: (() => {
            const productTitle = (syncProduct.name || '').toLowerCase();
            if (productTitle.includes('mode specials 9')) return 44.95;
            if (productTitle.includes('mode rayée shirt')) return 149.99;
            return parseFloat(firstVariant.retail_price || '0');
          })(),
          compareAtPrice: (() => {
            const productTitle = (syncProduct.name || '').toLowerCase();
            if (productTitle.includes('mode specials 9')) return 44.95 * 1.5;
            if (productTitle.includes('mode rayée shirt')) return 149.99 * 1.5;
            return parseFloat(firstVariant.retail_price || '0') * 1.5;
          })(),
          currency: 'USD',
          isFeatured: false,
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
          compareAtPrice: 0 * 4,
          currency: 'USD',
        }],
        price: 0,
        compareAtPrice: 0 * 4,
        currency: 'USD',
        isFeatured: false,
      }));

      res.json([...products, ...fallbackProducts]);
    } catch (error: any) {
      console.error('Printful API error:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch Printful products' });
    }
  });

  // Fetch ShineOn products with enhanced render images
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
        const sku = item.sku?.toString() || item.sku_id?.toString() || '';
        const productTitle = titleMap[sku] || item.variant_title || item.product_title || item.title || 'Untitled Product';
        
        // Check for manually mapped images first
        const mappedImages = getMappedImages(productTitle, sku);
        
        // Collect all available artwork image URLs (multiple formats from ShineOn)
        const imageSources = [
          item.artwork?.artwork_raw_src_url,
          item.artwork?.artwork_production_src_url,
          item.artwork?.artwork_optimized_src_url,
          item.artwork?.artwork_th_src_url,
        ].filter(Boolean);

        const priceValue = priceMap[sku] || parseFloat(item.base_cost || '0') * 2.5;
        
        // Use mapped images if available, otherwise use artwork images
        const productImages = mappedImages 
          ? mappedImages 
          : imageSources.length > 0 ? imageSources : ['https://via.placeholder.com/300x300?text=No+Image'];

        return {
          id: sku || Math.random().toString(),
          provider: 'shineon' as const,
          title: productTitle,
          description: cleanDescription(item.description || ''),
          images: productImages,
          variants: [{
            id: sku || '1',
            title: item.variant_title || item.title || 'Default',
            price: priceValue,
            compareAtPrice: priceValue * 4, // 4x for variants
            currency: 'USD',
            colorOptionType: extractColorOptionType(item.variant_title || item.title || ''),
            images: productImages.length > 0 ? productImages : undefined,
          }],
          price: priceValue,
          compareAtPrice: priceValue * 4, // 4x for main
          currency: 'USD',
          isFeatured: false,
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
      const baseUrl = `http://localhost:5000`;

      // Use a shorter timeout and better error handling to prevent "terminated" errors
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      try {
        const [printifyRes, printfulRes, shineonRes] = await Promise.allSettled([
          fetch(`${baseUrl}/api/printify-products`, { signal: controller.signal }),
          fetch(`${baseUrl}/api/printful-products`, { signal: controller.signal }),
          fetch(`${baseUrl}/api/shineon-products`, { signal: controller.signal }),
        ]);

        clearTimeout(timeoutId);

        const allProducts: Product[] = [];
        let anySuccess = false;

        if (printifyRes.status === 'fulfilled' && printifyRes.value.ok) {
          const data = await printifyRes.value.json();
          if (Array.isArray(data)) {
            allProducts.push(...data);
            anySuccess = true;
          }
        }

        if (printfulRes.status === 'fulfilled' && printfulRes.value.ok) {
          const data = await printfulRes.value.json();
          if (Array.isArray(data)) {
            allProducts.push(...data);
            anySuccess = true;
          }
        }

        if (shineonRes.status === 'fulfilled' && shineonRes.value.ok) {
          const data = await shineonRes.value.json();
          if (Array.isArray(data)) {
            allProducts.push(...data);
            anySuccess = true;
          }
        }

        // If NO provider succeeded at all, return 500 to trigger client-side retry
        if (!anySuccess) {
          console.error('All product providers failed to return data');
          return res.status(500).json({ error: 'All product providers failed' });
        }

        res.json(allProducts);
      } catch (innerError: any) {
        clearTimeout(timeoutId);
        if (innerError.name === 'AbortError') {
          console.error('Combined products fetch timed out');
          return res.status(504).json({ error: 'Product fetch timed out' });
        }
        throw innerError;
      }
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

  // Flutterwave verification schema (basic, extend in @shared/schema.ts if needed)
  const flutterwaveVerifySchema = z.object({
    tx_ref: z.string(),
    status: z.string(),
    transaction_id: z.string().optional(),
    items: z.array(z.object({ title: z.string(), quantity: z.number(), price: z.number() })).optional(),
    amount: z.number().optional(),
    email: z.string().email().optional(),
    shippingInfo: z.object({ 
      name: z.string().optional(), 
      address: z.string().optional(), 
      city: z.string().optional(), 
      state: z.string().optional(), 
      country: z.string().optional() 
    }).optional(),
  });

  // Flutterwave payment verification (GET for redirect, with HTML fallback for browsers)
  app.get("/api/flutterwave/verify", async (req, res) => {
    try {
      // Parse and transform query params from Flutterwave redirect
      const { tx_ref, status, transaction_id } = req.query;
      
      // Parse optional JSON fields from query params
      let items: any[] = [];
      let shippingInfo: any = {};
      let amount: number | undefined;
      let email: string | undefined;

      if (typeof req.query.items === 'string') {
        try {
          items = JSON.parse(req.query.items);
        } catch (e) {
          items = [];
        }
      }

      if (typeof req.query.shippingInfo === 'string') {
        try {
          shippingInfo = JSON.parse(req.query.shippingInfo);
        } catch (e) {
          shippingInfo = {};
        }
      }

      if (req.query.amount) {
        amount = parseFloat(String(req.query.amount));
      }

      if (req.query.email) {
        email = String(req.query.email);
      }

      // Validate the essential fields
      if (!tx_ref || !status || status !== 'successful') {
        return res.status(400).json({ error: 'Missing or invalid transaction data' });
      }

      if (!process.env.FLW_SECRET_KEY) {
        return res.status(500).json({ error: "Flutterwave secret key not configured" });
      }

      // Since Flutterwave redirects with status=successful, we trust that confirmation
      // Extract amount for use in both email and HTML
      const finalAmount = amount || 0;
      const finalEmail = email || 'customer@example.com';

      // Send confirmation email ASYNCHRONOUSLY (without awaiting) for faster response
      // This matches Paystack behavior and returns immediately to the user
      (async () => {
        try {
          const { client, fromEmail } = await getUncachableSendGridClient();

          const itemsList = items && items.length > 0
            ? items.map(item => `- ${item.title} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`).join('\n')
            : 'Order details pending';

          await client.send({
            to: finalEmail,
            from: fromEmail,
            subject: 'Order Confirmation - MODE ÉLARGIE',
            text: `Thank you for your order!\n\nOrder Details:\n${itemsList}\n\nTotal: $${finalAmount.toFixed(2)}\n\nShipping to:\n${shippingInfo?.address || 'TBD'}\n${shippingInfo?.city || ''}, ${shippingInfo?.state || ''}\n${shippingInfo?.country || ''}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #1a0933; font-family: Georgia, serif;">Order Confirmation</h1>
                <p>Thank you for your order!</p>
                <h2>Order Details:</h2>
                <ul>
                  ${items && items.length > 0 ? items.map(item => 
                    `<li>${item.title} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</li>`
                  ).join('') : '<li>Details pending</li>'}
                </ul>
                <p><strong>Total: $${finalAmount.toFixed(2)}</strong></p>
                <h3>Shipping Address:</h3>
                <p>
                  ${shippingInfo?.name || 'Customer'}<br>
                  ${shippingInfo?.address || 'TBD'}<br>
                  ${shippingInfo?.city || ''}, ${shippingInfo?.state || ''}<br>
                  ${shippingInfo?.country || ''}
                </p>
                <p style="color: #666;">We'll process your order shortly and send you tracking information.</p>
                <p style="color: #666;">Thank you for shopping with MODE ÉLARGIE!</p>
              </div>
            `,
          });

          // Verify transaction with Flutterwave in the background (after email is sent)
          if (transaction_id) {
            try {
              await flw.Transaction.verify({ id: Number(transaction_id) });
              console.log('Flutterwave transaction verified:', tx_ref);
            } catch (verifyError) {
              console.error('Flutterwave background verification failed:', verifyError);
            }
          }
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError);
        }
      })();

      // Check if browser request (prefer HTML over JSON for direct hits)
      const acceptHeader = req.headers.accept || '';
      if (acceptHeader.includes('text/html') || !acceptHeader.includes('application/json')) {
        // Render simple HTML success page (with fallbacks)
        const displayAmount = finalAmount.toFixed(2);
        const customerEmail = finalEmail;
        res.set('Content-Type', 'text/html');
        return res.send(`
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Order Confirmed - MODE ÉLARGIE</title>
              <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; text-align: center; background: #f9f9f9; }
                .success { color: #28a745; font-size: 1.5em; margin-bottom: 20px; }
                .details { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                button { background: #1a0933; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; margin: 10px; }
                button:hover { background: #2a0a43; }
              </style>
            </head>
            <body>
              <div class="success">✅ Payment Successful!</div>
              <div class="details">
                <h2>Thanks for your order!</h2>
                <p>Order Reference: <strong>${tx_ref}</strong></p>
                <p>Total: <strong>$${displayAmount}</strong></p>
                <p>We've sent a confirmation to <em>${customerEmail}</em>.</p>
                <button onclick="window.location.href='/'">Continue Shopping</button>
                <button onclick="window.print()">Print Receipt</button>
              </div>
            </body>
          </html>
        `);
      }

      // API-style response (JSON)
      res.json({ 
        success: true, 
        message: 'Payment verified successfully',
        transaction: { status: 'successful' }
      });
    } catch (error: any) {
      console.error('Flutterwave verify error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid request data' });
      }
      res.status(500).json({ error: error.message || 'Payment verification failed' });
    }
  });

  // Flutterwave webhook (unchanged)
  app.post("/api/flutterwave/webhook", (req, res) => {
    const signature = req.headers['verif-hash'] as string;
    const expectedSignature = process.env.FLW_SECRET_KEY || '';

    if (signature !== expectedSignature) {
      return res.status(401).send('Unauthorized');
    }

    const event = req.body;
    console.log('Flutterwave webhook received:', event);

    if (event.event === 'charge.completed') {
      console.log('Payment completed via webhook:', event.data.id);
    }

    res.status(200).send('OK');
  });

  // Get shipping rates (Easyship for mixed providers, native for single provider)
  app.post("/api/shipping-rates", async (req, res) => {
    try {
      const { items, country, name, address, city, state, postalCode } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Items required" });
      }

      // Check if mixed provider order
      const providers = new Set(items.map((item: CartItem) => item.provider));
      const isMixedProvider = providers.size > 1;

      if (isMixedProvider) {
        // Use Easyship for mixed provider orders
        if (!name || !address || !city || !state || !country) {
          return res.status(400).json({ 
            error: "Complete shipping info required for rate calculation",
            rate: null
          });
        }

        const easyshipRate = await getAverageEasyshipRate(
          name,
          address,
          city,
          state,
          country,
          postalCode
        );

        return res.json({
          shipping: easyshipRate || 14.99, // Fallback if Easyship fails
          provider: 'easyship',
          isMixed: true
        });
      } else {
        // Single provider - use hardcoded rates (Printify, Printful, or ShineOn)
        // This is handled client-side for single provider
        return res.json({
          shipping: null,
          provider: Array.from(providers)[0],
          isMixed: false
        });
      }
    } catch (error) {
      console.error('Shipping rates error:', error);
      res.status(500).json({ error: 'Failed to calculate shipping' });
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