/**
 * Shippo Integration for Mixed-Provider Orders
 * Used when cart contains items from multiple POD providers
 */

const SHIPPO_API_KEY = process.env.SHIPPO_API_KEY;
const SHIPPO_API_BASE = 'https://api.goshippo.com/v1';

interface ShippoAddress {
  name: string;
  street1: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone?: string;
  email?: string;
}

interface ShippoParcel {
  length: string;
  width: string;
  height: string;
  distance_unit: string;
  weight: string;
  mass_unit: string;
}

interface ShippoRate {
  object_id: string;
  provider: string;
  servicelevel: {
    name: string;
    token: string;
  };
  amount: string;
  currency: string;
  estimated_days: number;
}

interface ShippoShipment {
  object_id: string;
  rates: ShippoRate[];
}

/**
 * Calculate parcel dimensions based on typical POD items
 * Defaults to standard apparel/product sizes
 */
function getDefaultParcel(): ShippoParcel {
  return {
    length: '12',
    width: '9',
    height: '3',
    distance_unit: 'in',
    weight: '1.5', // Average weight for apparel
    mass_unit: 'lb',
  };
}

/**
 * Format Shippo address from checkout info
 */
function formatShippoAddress(
  name: string,
  address: string,
  city: string,
  state: string,
  country: string,
  postalCode?: string
): ShippoAddress {
  return {
    name,
    street1: address,
    city,
    state,
    postal_code: postalCode || '00000', // Shippo requires postal code
    country,
  };
}

/**
 * Create shipment and get rates from Shippo
 */
export async function getShippoRates(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<ShippoRate[] | null> {
  if (!SHIPPO_API_KEY) {
    console.warn('SHIPPO_API_KEY not set, returning null rates');
    return null;
  }

  try {
    const toAddress = formatShippoAddress(
      recipientName,
      recipientAddress,
      recipientCity,
      recipientState,
      recipientCountry,
      recipientPostalCode
    );

    const fromAddress: ShippoAddress = {
      name: 'MODE ÉLARGIE',
      street1: '1 Warehouse St',
      city: 'Lagos',
      state: 'Lagos',
      postal_code: '100001',
      country: 'NG', // Default origin (Nigeria)
    };

    const parcel = getDefaultParcel();

    // Create shipment
    const shipmentResponse = await fetch(`${SHIPPO_API_BASE}/shipments/`, {
      method: 'POST',
      headers: {
        'Authorization': `ShippoToken ${SHIPPO_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        object_purpose: 'QUOTE',
        address_from: fromAddress,
        address_to: toAddress,
        parcels: [parcel],
        async: false, // Wait for rates to be calculated
      }),
    });

    if (!shipmentResponse.ok) {
      const error = await shipmentResponse.json();
      console.error('Shippo API error:', error);
      return null;
    }

    const shipment: ShippoShipment = await shipmentResponse.json();
    return shipment.rates || [];
  } catch (error) {
    console.error('Error getting Shippo rates:', error);
    return null;
  }
}

/**
 * Get cheapest rate from Shippo
 */
export async function getCheapestShippoRate(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<number | null> {
  const rates = await getShippoRates(
    recipientName,
    recipientAddress,
    recipientCity,
    recipientState,
    recipientCountry,
    recipientPostalCode
  );

  if (!rates || rates.length === 0) {
    return null;
  }

  // Find cheapest rate
  const cheapest = rates.reduce((prev, current) => {
    const prevAmount = parseFloat(prev.amount);
    const currentAmount = parseFloat(current.amount);
    return currentAmount < prevAmount ? current : prev;
  });

  return parseFloat(cheapest.amount);
}

/**
 * Get average rate from Shippo (more reliable than cheapest for pricing)
 */
export async function getAverageShippoRate(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<number | null> {
  const rates = await getShippoRates(
    recipientName,
    recipientAddress,
    recipientCity,
    recipientState,
    recipientCountry,
    recipientPostalCode
  );

  if (!rates || rates.length === 0) {
    return null;
  }

  const total = rates.reduce((sum, rate) => sum + parseFloat(rate.amount), 0);
  return total / rates.length;
}
