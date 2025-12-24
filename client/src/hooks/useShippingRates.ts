import { useState, useEffect } from 'react';
import { CartItem } from '@shared/schema';
import { isMixedProviderOrder } from '@/lib/shipping';

/**
 * Hook to fetch shipping rates from Easyship for mixed-provider orders
 * Returns null for single-provider orders (use local rates instead)
 */
export function useShippingRates(
  items: CartItem[],
  country: string,
  name?: string,
  address?: string,
  city?: string,
  state?: string,
  postalCode?: string
) {
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Only fetch for mixed-provider orders with complete address
    if (!isMixedProviderOrder(items) || !name || !address || !city || !country) {
      setRate(null);
      setError(null);
      return;
    }

    const fetchRate = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/shipping-rates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items,
            country,
            name,
            address,
            city,
            state: state || city,
            postalCode: postalCode || '00000',
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to fetch shipping rates');
        }

        const data = await response.json();
        setRate(data.shipping || null);
      } catch (err) {
        console.error('Shipping rate error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setRate(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRate();
  }, [items, country, name, address, city, state, postalCode]);

  return { rate, loading, error };
}
