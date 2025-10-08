import { z } from "zod";

// Product schemas for unified POD product structure
export const productSchema = z.object({
  id: z.string(),
  provider: z.enum(['printify', 'printful', 'shineon']),
  title: z.string(),
  description: z.string().optional(),
  images: z.array(z.string()),
  variants: z.array(z.object({
    id: z.string(),
    title: z.string(),
    price: z.number(),
    currency: z.string().default('USD'),
  })),
  price: z.number(),
  currency: z.string().default('USD'),
});

export type Product = z.infer<typeof productSchema>;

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
