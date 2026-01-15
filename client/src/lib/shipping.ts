import { CartItem } from "@shared/schema";

// Shipping rates per provider per region (for single-provider orders)
// Format: Provider -> Region -> Rate (USD)
const SHIPPING_RATES: Record<string, Record<string, number>> = {
  'printify': {
    'NG': 3.99,      // Domestic Nigeria - cheapest (handled locally)
    'africa': 8.99,  // Africa (excluding NG)
    'europe': 12.99, // Europe
    'americas': 14.99, // North/South America
    'asia': 15.99,   // Asia
    'oceania': 18.99, // Australia, NZ, Pacific
  },
  'printful': {
    'NG': 5.99,      // Domestic Nigeria
    'africa': 10.99,
    'europe': 14.99,
    'americas': 16.99,
    'asia': 17.99,
    'oceania': 19.99,
  },
  'shineon': {
    'NG': 4.49,      // Domestic Nigeria
    'africa': 9.99,
    'europe': 13.99,
    'americas': 15.99,
    'asia': 16.99,
    'oceania': 18.99,
  },
};

// Country to region mapping
const COUNTRY_TO_REGION: Record<string, string> = {
  // Africa
  'Nigeria': 'NG',
  'Ghana': 'africa',
  'Kenya': 'africa',
  'South Africa': 'africa',
  'Egypt': 'africa',
  'Uganda': 'africa',
  
  // Europe
  'United Kingdom': 'europe',
  'Germany': 'europe',
  'France': 'europe',
  'Spain': 'europe',
  'Italy': 'europe',
  'Netherlands': 'europe',
  'Belgium': 'europe',
  'Austria': 'europe',
  'Switzerland': 'europe',
  'Sweden': 'europe',
  'Norway': 'europe',
  'Denmark': 'europe',
  'Poland': 'europe',
  'Portugal': 'europe',
  'Greece': 'europe',
  'Ireland': 'europe',
  'Czech Republic': 'europe',
  'Hungary': 'europe',
  'Romania': 'europe',
  
  // Americas
  'United States': 'americas',
  'Canada': 'americas',
  'Mexico': 'americas',
  'Brazil': 'americas',
  'Argentina': 'americas',
  'Colombia': 'americas',
  'Chile': 'americas',
  'Peru': 'americas',
  'Jamaica': 'americas',
  'Dominican Republic': 'americas',
  'Trinidad and Tobago': 'americas',
  
  // Asia
  'Japan': 'asia',
  'China': 'asia',
  'India': 'asia',
  'South Korea': 'asia',
  'Thailand': 'asia',
  'Vietnam': 'asia',
  'Philippines': 'asia',
  'Indonesia': 'asia',
  'Malaysia': 'asia',
  'Singapore': 'asia',
  'Pakistan': 'asia',
  'Bangladesh': 'asia',
  'Saudi Arabia': 'asia',
  'UAE': 'asia',
  'Israel': 'asia',
  
  // Oceania
  'Australia': 'oceania',
  'New Zealand': 'oceania',
  'Fiji': 'oceania',
};

// Detect if order has items from multiple providers
export function isMixedProviderOrder(items: CartItem[]): boolean {
  const providers = new Set(items.map(item => item.provider));
  return providers.size > 1;
}

// Get unique providers in cart
export function getProvidersInCart(items: CartItem[]): string[] {
  const providers = new Set(items.map(item => item.provider));
  return Array.from(providers);
}

// Export mapping for frontend select
export { COUNTRY_TO_REGION };

// Get region from country
function getRegion(country: string): string {
  return COUNTRY_TO_REGION[country] || 'europe'; // Default to Europe for unknown countries
}

// Get shipping rate for a provider to a region (single provider order)
export function getShippingRateByRegion(provider: string, region: string): number {
  return SHIPPING_RATES[provider]?.[region] ?? SHIPPING_RATES[provider]?.['europe'] ?? 12.99;
}

// Calculate shipping for a single provider to a country
export function getProviderShipping(provider: string, country: string): number {
  const region = getRegion(country);
  return getShippingRateByRegion(provider, region);
}

// Calculate total shipping for cart items based on destination country
export function calculateTotalShipping(items: CartItem[], country: string = 'Nigeria', mixedProviderRate?: number): number {
  // If mixed provider and we have a Shippo rate, use it once
  if (isMixedProviderOrder(items) && mixedProviderRate !== undefined) {
    return mixedProviderRate;
  }

  // Single provider - use native rates (charged once per provider)
  const providerShipping = new Map<string, number>();
  items.forEach(item => {
    if (!providerShipping.has(item.provider)) {
      providerShipping.set(item.provider, getProviderShipping(item.provider, country));
    }
  });

  return Array.from(providerShipping.values()).reduce((sum, cost) => sum + cost, 0);
}

// Get shipping breakdown by provider with location awareness
export function getShippingBreakdown(
  items: CartItem[], 
  country: string = 'Nigeria',
  mixedProviderRate?: number
): Array<{ provider: string; cost: number; region: string }> {
  const region = getRegion(country);

  // Mixed provider order - show Easyship rate
  if (isMixedProviderOrder(items) && mixedProviderRate !== undefined) {
    return [{
      provider: 'Multi-Provider (Easyship)',
      cost: mixedProviderRate,
      region: region === 'NG' ? 'Nigeria (Domestic)' : region.charAt(0).toUpperCase() + region.slice(1),
    }];
  }

  // Single provider - show individual rates
  const breakdown = new Map<string, number>();
  items.forEach(item => {
    if (!breakdown.has(item.provider)) {
      breakdown.set(item.provider, getProviderShipping(item.provider, country));
    }
  });

  return Array.from(breakdown.entries()).map(([provider, cost]) => ({
    provider: provider.charAt(0).toUpperCase() + provider.slice(1),
    cost,
    region: region === 'NG' ? 'Nigeria (Domestic)' : region.charAt(0).toUpperCase() + region.slice(1),
  }));
}

// Get detailed shipping info (for display purposes)
export function getShippingInfo(
  items: CartItem[], 
  country: string = 'Nigeria',
  mixedProviderRate?: number
): {
  total: number;
  breakdown: Array<{ provider: string; cost: number; region: string }>;
  region: string;
  isDomestic: boolean;
  isMixed: boolean;
} {
  const region = getRegion(country);
  const breakdown = getShippingBreakdown(items, country, mixedProviderRate);
  const total = calculateTotalShipping(items, country, mixedProviderRate);

  return {
    total,
    breakdown,
    region,
    isDomestic: region === 'NG',
    isMixed: isMixedProviderOrder(items),
  };
}
