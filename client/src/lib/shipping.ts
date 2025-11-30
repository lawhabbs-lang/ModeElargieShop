import { CartItem } from "@shared/schema";

// Shipping costs per provider
const PROVIDER_SHIPPING_COSTS: Record<string, number> = {
  'printify': 5.99,
  'printful': 7.99,
  'shineon': 6.49,
};

// Get shipping cost for a single item
export function getShippingCost(provider: string): number {
  return PROVIDER_SHIPPING_COSTS[provider] || 5.99;
}

// Calculate total shipping for cart items
export function calculateTotalShipping(items: CartItem[]): number {
  const providerShipping = new Map<string, number>();

  // Calculate shipping per provider (once per provider)
  items.forEach(item => {
    if (!providerShipping.has(item.provider)) {
      providerShipping.set(item.provider, getShippingCost(item.provider));
    }
  });

  // Sum all provider shipping costs
  return Array.from(providerShipping.values()).reduce((sum, cost) => sum + cost, 0);
}

// Get shipping breakdown by provider
export function getShippingBreakdown(items: CartItem[]): Array<{ provider: string; cost: number }> {
  const breakdown = new Map<string, number>();

  items.forEach(item => {
    if (!breakdown.has(item.provider)) {
      breakdown.set(item.provider, getShippingCost(item.provider));
    }
  });

  return Array.from(breakdown.entries()).map(([provider, cost]) => ({
    provider: provider.charAt(0).toUpperCase() + provider.slice(1),
    cost,
  }));
}
