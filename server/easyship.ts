/**
 * Easyship Integration for Mixed-Provider Orders
 * Used when cart contains items from multiple POD providers
 * Handles 250+ global couriers with automated customs/duty calculations
 */

// Use sandbox token for testing
const EASYSHIP_API_KEY = process.env.EASYSHIP_SANDBOX_TOKEN || process.env.EASYSHIP_PROD_TOKEN;
const EASYSHIP_API_BASE = 'https://sandbox.api.easyship.com/v2';

interface EasyshipAddress {
  line_1: string;
  city: string;
  state: string;
  postal_code: string;
  country_alpha2: string;
}

interface EasyshipRateResponse {
  rates: Array<{
    courier_id: string;
    courier_name: string;
    total_charge: number;
    min_delivery_time: number;
    max_delivery_time: number;
    currency: string;
  }>;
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
 * Get default parcel for typical POD items
 */
function getDefaultParcel() {
  return {
    box: {
      height: 8,
      width: 23,
      length: 31,
    },
    items: [
      {
        quantity: 1,
        dimensions: {
          height: 8,
          width: 23,
          length: 31,
        },
        description: 'Apparel Merchandise',
        actual_weight: 0.7,
      },
    ],
  };
}

/**
 * Format address for Easyship API
 */
function formatEasyshipAddress(
  address: string,
  city: string,
  state: string,
  country: string,
  postalCode?: string
): EasyshipAddress {
  return {
    line_1: address,
    city,
    state: state || city,
    postal_code: postalCode || '00000',
    country_alpha2: getCountryCode(country),
  };
}

/**
 * Get shipping rates from Easyship
 */
export async function getEasyshipRates(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<any[] | null> {
  // Nigeria local shipping uses a fixed rate to avoid API latency and permission issues
  if (recipientCountry === 'Nigeria') {
    return [{
      courier_id: 'local_ng',
      courier_name: 'Standard Local Shipping (NG)',
      total_charge: 10.00, // USD equivalent for fixed rate
      min_delivery_time: 2,
      max_delivery_time: 5,
      currency: 'USD'
    }];
  }

  if (!EASYSHIP_API_KEY) {
    console.warn('EASYSHIP_API_KEY (Sandbox or Prod) not set, returning null rates');
    return null;
  }

  try {
    const toAddress = formatEasyshipAddress(
      recipientAddress,
      recipientCity,
      recipientState,
      recipientCountry,
      recipientPostalCode
    );

    // US origin address for testing sandbox
    const fromAddress: EasyshipAddress = {
      line_1: '4421 Atlantic Ave',
      city: 'Fayetteville',
      state: 'NC',
      postal_code: '28306',
      country_alpha2: 'US',
    };

    const parcel = getDefaultParcel();

    const response = await fetch(`${EASYSHIP_API_BASE}/rates`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${EASYSHIP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        origin_address: fromAddress,
        destination_address: toAddress,
        incoterms: 'DDU',
        insurance: { is_insured: false },
        courier_selection: {
          apply_shipping_rules: true
        },
        shipping_settings: {
          units: {
            weight: 'kg',
            dimensions: 'cm'
          }
        },
        parcels: [parcel],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Easyship detailed error:', JSON.stringify(errorData, null, 2));
      return null;
    }

    const data: EasyshipRateResponse = await response.json();
    return data.rates || [];
  } catch (error) {
    console.error('Error getting Easyship rates:', error);
    return null;
  }
}

/**
 * Get average rate from Easyship
 */
export async function getAverageEasyshipRate(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<number | null> {
  const rates = await getEasyshipRates(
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

  const prices = rates
    .map(r => r.total_charge)
    .filter(p => typeof p === 'number')
    .sort((a, b) => a - b);

  if (prices.length === 0) return null;

  const mid = Math.floor(prices.length / 2);
  return prices.length % 2 === 0 ? (prices[mid - 1] + prices[mid]) / 2 : prices[mid];
}

/**
 * Get courier options with prices
 */
export async function getEasyshipCourierOptions(
  recipientName: string,
  recipientAddress: string,
  recipientCity: string,
  recipientState: string,
  recipientCountry: string,
  recipientPostalCode?: string
): Promise<Array<{ name: string; price: number; duration: string }> | null> {
  const rates = await getEasyshipRates(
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

  return rates.map(r => ({
    name: r.courier_name,
    price: r.total_charge,
    duration: `${r.min_delivery_time}-${r.max_delivery_time} days`,
  }));
}
