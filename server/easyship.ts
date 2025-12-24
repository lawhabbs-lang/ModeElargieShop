/**
 * Easyship Integration for Mixed-Provider Orders
 * Used when cart contains items from multiple POD providers
 * Handles 250+ global couriers with automated customs/duty calculations
 */

// Use production token by default (switch to EASYSHIP_SANDBOX_TOKEN for testing)
const EASYSHIP_API_KEY = process.env.EASYSHIP_PROD_TOKEN || process.env.EASYSHIP_SANDBOX_TOKEN;
const EASYSHIP_API_BASE = 'https://api.easyship.com/v2';

interface EasyshipAddress {
  name: string;
  line1: string;
  city: string;
  state: string;
  postal_code: string;
  country_alpha2: string;
  phone?: string;
  email?: string;
}

interface EasyshipParcel {
  weight: number;
  dimension: {
    height: number;
    width: number;
    length: number;
  };
  items: Array<{
    quantity: number;
    description: string;
  }>;
}

interface EasyshipCourier {
  courier_id: string;
  courier_name: string;
  full_name: string;
  service_type: string;
  shipping_price: number;
  estimated_duration: string;
}

interface EasyshipRates {
  couriers: EasyshipCourier[];
}

/**
 * Get default parcel for typical POD items
 */
function getDefaultParcel(): EasyshipParcel {
  return {
    weight: 0.68, // ~1.5 lbs in kg
    dimension: {
      height: 7.62,  // 3 inches in cm
      width: 22.86,  // 9 inches in cm
      length: 30.48, // 12 inches in cm
    },
    items: [
      {
        quantity: 1,
        description: 'Merchandise',
      },
    ],
  };
}

/**
 * Convert country code to Easyship format (2-letter ISO code)
 */
function getCountryCode(country: string): string {
  const countryMap: Record<string, string> = {
    'Nigeria': 'NG',
    'Ghana': 'GH',
    'Kenya': 'KE',
    'South Africa': 'ZA',
    'Egypt': 'EG',
    'Uganda': 'UG',
    'United Kingdom': 'GB',
    'Germany': 'DE',
    'France': 'FR',
    'Spain': 'ES',
    'Italy': 'IT',
    'Netherlands': 'NL',
    'Belgium': 'BE',
    'Austria': 'AT',
    'Switzerland': 'CH',
    'Sweden': 'SE',
    'Norway': 'NO',
    'Denmark': 'DK',
    'Poland': 'PL',
    'Portugal': 'PT',
    'Greece': 'GR',
    'Ireland': 'IE',
    'Czech Republic': 'CZ',
    'Hungary': 'HU',
    'Romania': 'RO',
    'United States': 'US',
    'Canada': 'CA',
    'Mexico': 'MX',
    'Brazil': 'BR',
    'Argentina': 'AR',
    'Colombia': 'CO',
    'Chile': 'CL',
    'Peru': 'PE',
    'Jamaica': 'JM',
    'Dominican Republic': 'DO',
    'Trinidad and Tobago': 'TT',
    'Japan': 'JP',
    'China': 'CN',
    'India': 'IN',
    'South Korea': 'KR',
    'Thailand': 'TH',
    'Vietnam': 'VN',
    'Philippines': 'PH',
    'Indonesia': 'ID',
    'Malaysia': 'MY',
    'Singapore': 'SG',
    'Pakistan': 'PK',
    'Bangladesh': 'BD',
    'Saudi Arabia': 'SA',
    'UAE': 'AE',
    'Israel': 'IL',
    'Australia': 'AU',
    'New Zealand': 'NZ',
    'Fiji': 'FJ',
  };

  return countryMap[country] || 'US';
}

/**
 * Format address for Easyship API
 */
function formatEasyshipAddress(
  name: string,
  address: string,
  city: string,
  state: string,
  country: string,
  postalCode?: string
): EasyshipAddress {
  return {
    name,
    line1: address,
    city,
    state: state || city, // Fallback to city if state not provided
    postal_code: postalCode || '00000',
    country_alpha2: getCountryCode(country),
  };
}

/**
 * Get shipping rates from Easyship
 * Returns available couriers with pricing
 */
export async function getEasyshipRates(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<EasyshipCourier[] | null> {
  if (!EASYSHIP_API_KEY) {
    console.warn('EASYSHIP_API_KEY not set, returning null rates');
    return null;
  }

  try {
    const toAddress = formatEasyshipAddress(
      recipientName,
      recipientAddress,
      recipientCity,
      recipientState,
      recipientCountry,
      recipientPostalCode
    );

    const fromAddress: EasyshipAddress = {
      name: 'MODE ÉLARGIE',
      line1: '1 Warehouse St',
      city: 'Lagos',
      state: 'Lagos',
      postal_code: '100001',
      country_alpha2: 'NG',
    };

    const parcel = getDefaultParcel();

    // Create shipment and get rates
    const ratesResponse = await fetch(`${EASYSHIP_API_BASE}/shipments/rates/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${EASYSHIP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        origin_address: fromAddress,
        destination_address: toAddress,
        parcels: [parcel],
        incoterms: 'DDU', // Duty owed by recipient (transparent for customers)
        insurance: {
          is_insured: false,
        },
        courier_selection: {
          apply_shipping_rules: true,
          allow_courier_fallback: true,
        },
      }),
    });

    if (!ratesResponse.ok) {
      const error = await ratesResponse.json();
      console.error('Easyship API error:', error);
      return null;
    }

    const data: EasyshipRates = await ratesResponse.json();
    return data.couriers || [];
  } catch (error) {
    console.error('Error getting Easyship rates:', error);
    return null;
  }
}

/**
 * Get cheapest rate from Easyship
 */
export async function getCheapestEasyshipRate(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<number | null> {
  const couriers = await getEasyshipRates(
    recipientName,
    recipientAddress,
    recipientCity,
    recipientState,
    recipientCountry,
    recipientPostalCode
  );

  if (!couriers || couriers.length === 0) {
    return null;
  }

  // Find cheapest courier
  const cheapest = couriers.reduce((prev, current) =>
    current.shipping_price < prev.shipping_price ? current : prev
  );

  return cheapest.shipping_price;
}

/**
 * Get average rate from Easyship (more reliable for pricing than cheapest)
 * Shows typical cost across available options
 */
export async function getAverageEasyshipRate(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<number | null> {
  const couriers = await getEasyshipRates(
    recipientName,
    recipientAddress,
    recipientCity,
    recipientState,
    recipientCountry,
    recipientPostalCode
  );

  if (!couriers || couriers.length === 0) {
    return null;
  }

  // Calculate average of top couriers (skip outliers)
  const prices = couriers
    .map(c => c.shipping_price)
    .sort((a, b) => a - b);

  // Use median to avoid extreme outliers
  const mid = Math.floor(prices.length / 2);
  if (prices.length % 2 === 0) {
    return (prices[mid - 1] + prices[mid]) / 2;
  }
  return prices[mid];
}

/**
 * Get courier options with prices (for customer display)
 */
export async function getEasyshipCourierOptions(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<Array<{ name: string; price: number; duration: string }> | null> {
  const couriers = await getEasyshipRates(
    recipientName,
    recipientAddress,
    recipientCity,
    recipientState,
    recipientCountry,
    recipientPostalCode
  );

  if (!couriers || couriers.length === 0) {
    return null;
  }

  return couriers.map(c => ({
    name: c.full_name,
    price: c.shipping_price,
    duration: c.estimated_duration,
  }));
}
