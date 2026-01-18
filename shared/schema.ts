import { z } from "zod";

// Collection types
export const collectionTypes = [
  'adidas-collection',
  'high-fashion-jerseys',
  'the-mode-collection',
  'y2k-retro-sweatpants',
  'croissant-collection',
  'shoe-collection',
  'jewelry-collection',
  'hoodies-sweats',
  'luxury-watch-brand'
] as const;

export const collectionSchema = z.object({
  id: z.enum(collectionTypes),
  name: z.string(),
  description: z.string(),
  image: z.string().optional(),
});

export type Collection = z.infer<typeof collectionSchema>;

// Product variant with enhanced attributes
export const variantSchema = z.object({
  id: z.string(),
  title: z.string(),
  price: z.number(),
  compareAtPrice: z.number().optional(),  // <- Added here for variants
  currency: z.string().default('USD'),
  size: z.string().optional(),
  color: z.string().optional(),
  colorHex: z.string().optional(),
  colorOptionType: z.string().optional(), // e.g., "Drawstring", "Button", "Clothes", "Text"
  inStock: z.boolean().default(true),
  images: z.array(z.string()).optional(), // Variant-specific images (color-synced)
});

export type Variant = z.infer<typeof variantSchema>;

// Product schemas for unified POD product structure
export const productSchema = z.object({
  id: z.string(),
  provider: z.enum(['printify', 'printful', 'shineon']),
  title: z.string(),
  description: z.string().optional(),
  images: z.array(z.string()),
  variants: z.array(variantSchema),
  price: z.number(),
  compareAtPrice: z.number().optional(),  // <- Added here for main product
  currency: z.string().default('USD'),
  collection: z.enum(collectionTypes).optional(),
  tags: z.array(z.string()).optional(),
  isFeatured: z.boolean().default(false),
});

export type Product = z.infer<typeof productSchema>;

// Reviews schema
export const reviewSchema = z.object({
  id: z.string(),
  productId: z.string().optional(), // If null, it's a general store review
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email().optional(),
  rating: z.number().min(1).max(5),
  text: z.string().min(10, "Review must be at least 10 characters"),
  date: z.string(),
  approved: z.boolean().default(false),
});

export const insertReviewSchema = reviewSchema.omit({ id: true, date: true, approved: true });

export type Review = z.infer<typeof reviewSchema>;
export type InsertReview = z.infer<typeof insertReviewSchema>;

// Cart item schema
export const cartItemSchema = z.object({
  productId: z.string(),
  variantId: z.string(),
  provider: z.enum(['printify', 'printful', 'shineon']),
  title: z.string(),
  image: z.string(),
  price: z.number(),
  currency: z.string(),
  quantity: z.number().min(1),
});

export type CartItem = z.infer<typeof cartItemSchema>;

// Checkout/Shipping schema
export const checkoutSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  country: z.string().default("Nigeria"),
  postalCode: z.string().optional(),
});

export type CheckoutInfo = z.infer<typeof checkoutSchema>;

// Email subscription schema
export const subscribeSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export type SubscribeInfo = z.infer<typeof subscribeSchema>;

// Paystack verification schema
export const paystackVerifySchema = z.object({
  reference: z.string(),
  email: z.string().email(),
  amount: z.number(),
  items: z.array(cartItemSchema),
  shippingInfo: checkoutSchema,
});

export type PaystackVerify = z.infer<typeof paystackVerifySchema>;

// Currency conversion
export const currencyRates = z.object({
  USD: z.number(),
  NGN: z.number(),
  EUR: z.number(),
  GBP: z.number(),
});

export type CurrencyRates = z.infer<typeof currencyRates>;