import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema, type CheckoutInfo, type CurrencyRates } from "@shared/schema";
import { cartStorage } from "@/lib/cart";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useShippingRates } from "@/hooks/useShippingRates";
import { useLocation } from "wouter";
import { Loader2, CreditCard, Zap, Check, ChevronsUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { calculateTotalShipping, getShippingBreakdown, COUNTRY_TO_REGION } from "@/lib/shipping";
import { cn } from "@/lib/utils";

// Get all unique countries from shipping regions
const ALL_COUNTRIES = Object.keys(COUNTRY_TO_REGION).sort();

declare global {
  interface Window {
    PaystackPop: any;
    ApplePaySession: any;
    google: any;
    FlutterwaveCheckout: any;
  }
}

// Country code to currency mapping
const COUNTRY_CURRENCY_MAP: { [key: string]: { currency: string; country: string } } = {
  'NG': { currency: 'NGN', country: 'Nigeria' },
  'US': { currency: 'USD', country: 'United States' },
  'GB': { currency: 'GBP', country: 'United Kingdom' },
  'DE': { currency: 'EUR', country: 'Germany' },
  'FR': { currency: 'EUR', country: 'France' },
  'ES': { currency: 'EUR', country: 'Spain' },
  'IT': { currency: 'EUR', country: 'Italy' },
  'NL': { currency: 'EUR', country: 'Netherlands' },
  'BE': { currency: 'EUR', country: 'Belgium' },
  'AT': { currency: 'EUR', country: 'Austria' },
  'CH': { currency: 'EUR', country: 'Switzerland' },
  'SE': { currency: 'EUR', country: 'Sweden' },
  'NO': { currency: 'EUR', country: 'Norway' },
  'DK': { currency: 'EUR', country: 'Denmark' },
  'CA': { currency: 'USD', country: 'Canada' },
  'AU': { currency: 'USD', country: 'Australia' },
  'JP': { currency: 'USD', country: 'Japan' },
  'ZA': { currency: 'USD', country: 'South Africa' },
  'KE': { currency: 'USD', country: 'Kenya' },
  'GH': { currency: 'USD', country: 'Ghana' },
};

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");
  const [detectedCountry, setDetectedCountry] = useState<string>("");
  const [cartItems] = useState(cartStorage.getCart());
  const [isPaystackLoaded, setIsPaystackLoaded] = useState(false);
  const [isGooglePayReady, setIsGooglePayReady] = useState(false);
  const [isNigerian, setIsNigerian] = useState(false);
  const [flutterwavePending, setFlutterwavePending] = useState(false);

  const form = useForm<CheckoutInfo>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      country: "Nigeria",
      postalCode: "",
    },
  });

  // Detect location and set default payment method + currency
  useEffect(() => {
    const detectLocation = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        const countryCode = data.country_code;
        const countryName = data.country_name || 'Unknown';
        
        console.log('Detected Location:', { countryCode, countryName });
        
        setDetectedCountry(countryName);
        setIsNigerian(countryCode === 'NG');
        
        // Map country to currency
        const mappedData = COUNTRY_CURRENCY_MAP[countryCode];
        if (mappedData) {
          setSelectedCurrency(mappedData.currency);
          form.setValue('country', mappedData.country);
        } else {
          // Default to international with Flutterwave
          setSelectedCurrency('USD');
          form.setValue('country', countryName);
        }
      } catch (error) {
        console.error('Location detection failed:', error);
        setIsNigerian(true);
        setSelectedCurrency('NGN');
        setDetectedCountry('Nigeria');
        form.setValue('country', 'Nigeria');
      }
    };
    
    detectLocation();
  }, [form]);

  // Load payment scripts
  useEffect(() => {
    // Check Paystack
    if (window.PaystackPop) {
      setIsPaystackLoaded(true);
    }

    // Check Google Pay
    const checkGooglePay = async () => {
      if (window.google?.payments?.api) {
        try {
          const paymentsClient = new window.google.payments.api.PaymentsClient({
            environment: 'TEST',
          });
          const isReadyToPay = await paymentsClient.isReadyToPay({
            apiVersion: 2,
            apiVersionMinor: 0,
            allowedPaymentMethods: [{
              type: 'CARD',
              parameters: {
                allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
                allowedCardNetworks: ['MASTERCARD', 'VISA'],
              },
            }],
          });
          if (isReadyToPay.result) {
            setIsGooglePayReady(true);
          }
        } catch (error) {
          console.error('Google Pay check failed:', error);
        }
      }
    };

    // Load Flutterwave script
    const flutterwaveScript = document.createElement('script');
    flutterwaveScript.src = 'https://checkout.flutterwave.com/v3.js';
    document.head.appendChild(flutterwaveScript);

    // Retry checking Google Pay if not loaded immediately
    const googlePayTimer = setInterval(() => {
      if (window.google?.payments?.api) {
        checkGooglePay();
        clearInterval(googlePayTimer);
      }
    }, 100);

    return () => {
      clearInterval(googlePayTimer);
      if (document.head.contains(flutterwaveScript)) {
        document.head.removeChild(flutterwaveScript);
      }
    };
  }, []);

  // Fetch currency rates
  const { data: rates } = useQuery<CurrencyRates>({
    queryKey: ['/api/currency-rates'],
  });

  const country = form.watch('country') || 'Nigeria';
  const name = form.watch('name');
  const address = form.watch('address');
  const city = form.watch('city');
  const state = form.watch('state');
  const postalCode = form.watch('postalCode');

  // Fetch Easyship rates for mixed-provider orders
  const { rate: mixedProviderRate, loading: shippingLoading } = useShippingRates(
    cartItems,
    country,
    name,
    address,
    city,
    state,
    postalCode
  );

  // Auto-detect country/state from input if not set
  useEffect(() => {
    if (country && country !== detectedCountry) {
      setDetectedCountry(country);
      setIsNigerian(country === 'Nigeria');
      
      // Update currency automatically when country changes
      const countryCode = Object.keys(COUNTRY_CURRENCY_MAP).find(
        key => COUNTRY_CURRENCY_MAP[key].country === country
      );
      if (countryCode) {
        setSelectedCurrency(COUNTRY_CURRENCY_MAP[countryCode].currency);
      }
    }
  }, [country, detectedCountry]);

  // Debounced address search for autocomplete
  const [addressSuggestions, setAddressSuggestions] = useState<any[]>([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);

  const searchAddress = async (query: string) => {
    if (query.length < 5) {
      setAddressSuggestions([]);
      return;
    }

    setIsSearchingAddress(true);
    try {
      // Use photon.komoot.io for free, no-key address autocomplete
      const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`);
      const data = await response.json();
      setAddressSuggestions(data.features || []);
    } catch (error) {
      console.error('Address search failed:', error);
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleAddressSelect = (feature: any) => {
    const props = feature.properties;
    const addr = [props.name, props.street].filter(Boolean).join(' ');
    form.setValue('address', addr);
    form.setValue('city', props.city || props.town || props.village || '');
    form.setValue('state', props.state || '');
    form.setValue('postalCode', props.postcode || '');
    
    // Match country
    const countryName = props.country;
    if (countryName) {
      const matchedCountry = ALL_COUNTRIES.find(c => 
        c.toLowerCase() === countryName.toLowerCase() || 
        countryName.toLowerCase().includes(c.toLowerCase())
      );
      if (matchedCountry) {
        form.setValue('country', matchedCountry);
      }
    }
    
    setAddressSuggestions([]);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingCost = calculateTotalShipping(cartItems, country, mixedProviderRate || undefined);
  const shippingBreakdown = getShippingBreakdown(cartItems, country, mixedProviderRate || undefined);
  const total = subtotal + shippingCost;

  // Currency conversion using live rates with fallback
  const convertedTotal = rates 
    ? total * (rates[selectedCurrency as keyof CurrencyRates] || 1)
    : selectedCurrency === "NGN" ? total * 1600 : 
      selectedCurrency === "EUR" ? total * 0.92 :
      selectedCurrency === "GBP" ? total * 0.79 :
      total;

  const verifyPaymentMutation = useMutation({
    mutationFn: (reference: string) => 
      apiRequest("POST", "/api/paystack/verify", {
        reference,
        email: form.getValues("email"),
        amount: convertedTotal,
        items: cartItems,
        shippingInfo: form.getValues(),
      }),
    onSuccess: () => {
      cartStorage.clearCart();
      window.dispatchEvent(new Event('cartUpdated'));
      toast({
        title: "Payment successful!",
        description: "Your order has been confirmed. Check your email for details.",
      });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Payment verification failed",
        description: "Please contact support.",
        variant: "destructive",
      });
    },
  });

  const handlePaystackPayment = (formData: CheckoutInfo) => {
    if (!isPaystackLoaded || !window.PaystackPop) {
      toast({
        title: "Payment system loading",
        description: "Please wait a moment and try again.",
        variant: "destructive",
      });
      return;
    }

    // Use public key from environment or show setup message
    const paystackKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
    if (!paystackKey) {
      toast({
        title: "Payment not configured",
        description: "Paystack public key is missing. Please contact support.",
        variant: "destructive",
      });
      return;
    }

    const handler = window.PaystackPop.setup({
      key: paystackKey,
      email: formData.email,
      amount: Math.round(convertedTotal * 100), // Convert to kobo/cents
      currency: selectedCurrency,
      ref: 'ME-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
      onClose: () => {
        toast({
          title: "Payment cancelled",
          description: "Transaction was not completed.",
        });
      },
      callback: (response: any) => {
        verifyPaymentMutation.mutate(response.reference);
      },
    });

    handler.openIframe();
  };

  const checkApplePayAvailability = () => {
    return window.ApplePaySession && window.ApplePaySession.canMakePayments();
  };

  const handleApplePay = async (formData: CheckoutInfo) => {
    if (!checkApplePayAvailability()) {
      toast({
        title: "Apple Pay not available",
        description: "Apple Pay is not supported on this device or browser.",
        variant: "destructive",
      });
      return;
    }

    try {
      const paymentRequest = {
        countryCode: 'NG',
        currencyCode: selectedCurrency,
        supportedNetworks: ['visa', 'masterCard', 'amex'],
        merchantCapabilities: ['supports3DS'],
        total: {
          label: 'MODE ÉLARGIE',
          amount: convertedTotal.toFixed(2),
        },
      };

      const session = new window.ApplePaySession(3, paymentRequest);

      session.onvalidatemerchant = async (event: any) => {
        try {
          toast({
            title: "Apple Pay Setup Required",
            description: "Apple Pay requires merchant certificate configuration. Contact support to enable.",
          });
          session.abort();
        } catch (error) {
          console.error('Apple Pay validation error:', error);
          session.abort();
        }
      };

      session.onpaymentauthorized = (event: any) => {
        console.log('Apple Pay token:', event.payment.token);

        const result = {
          status: window.ApplePaySession.STATUS_SUCCESS,
        };
        session.completePayment(result);

        toast({
          title: "Payment successful",
          description: "Your Apple Pay order has been confirmed.",
        });
        cartStorage.clearCart();
        window.dispatchEvent(new Event('cartUpdated'));
        setLocation("/");
      };

      session.begin();
    } catch (error) {
      console.error('Apple Pay error:', error);
      toast({
        title: "Apple Pay error",
        description: "Failed to initialize Apple Pay. Ensure you're on a supported device.",
        variant: "destructive",
      });
    }
  };

  const handleGooglePay = async (formData: CheckoutInfo) => {
    if (!isGooglePayReady || !window.google?.payments?.api) {
      toast({
        title: "Google Pay not available",
        description: "Google Pay is not supported on this device or browser.",
        variant: "destructive",
      });
      return;
    }

    try {
      const paymentsClient = new window.google.payments.api.PaymentsClient({
        environment: 'TEST',
      });

      const googlePayMerchantId = import.meta.env.VITE_GOOGLE_PAY_MERCHANT_ID || 'MODE_ELARGIE';

      const paymentDataRequest = {
        apiVersion: 2,
        apiVersionMinor: 0,
        allowedPaymentMethods: [{
          type: 'CARD',
          parameters: {
            allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
            allowedCardNetworks: ['MASTERCARD', 'VISA', 'AMEX'],
          },
          tokenizationSpecification: {
            type: 'PAYMENT_GATEWAY',
            parameters: {
              gateway: 'stripe',
              gatewayMerchantId: import.meta.env.VITE_GATEWAY_MERCHANT_ID || 'example',
            },
          },
        }],
        merchantInfo: {
          merchantId: googlePayMerchantId,
          merchantName: 'MODE ÉLARGIE',
        },
        transactionInfo: {
          totalPriceStatus: 'FINAL',
          totalPrice: convertedTotal.toFixed(2),
          currencyCode: selectedCurrency,
          countryCode: 'NG',
        },
        callbackIntents: ['PAYMENT_AUTHORIZATION'],
      };

      const paymentData = await paymentsClient.loadPaymentData(paymentDataRequest);

      console.log('Google Pay token:', paymentData.paymentMethodData.tokenizationData.token);

      toast({
        title: "Payment successful",
        description: "Your Google Pay order has been confirmed.",
      });

      cartStorage.clearCart();
      window.dispatchEvent(new Event('cartUpdated'));
      setLocation("/");
    } catch (error: any) {
      if (error.statusCode === 'CANCELED') {
        toast({
          title: "Payment cancelled",
          description: "Google Pay was cancelled.",
        });
      } else {
        console.error('Google Pay error:', error);
        toast({
          title: "Google Pay error",
          description: error.message || "Failed to process Google Pay payment.",
          variant: "destructive",
        });
      }
    }
  };

  const handleFlutterwavePay = (formData: CheckoutInfo) => {
    const flwPublicKey = import.meta.env.VITE_FLW_PUBLIC_KEY;
    if (!flwPublicKey) {
      toast({
        title: "Payment not configured",
        description: "Flutterwave public key is missing. Please contact support.",
        variant: "destructive",
      });
      return;
    }

    if (!window.FlutterwaveCheckout) {
      toast({
        title: "Payment system loading",
        description: "Please wait a moment and try again.",
        variant: "destructive",
      });
      return;
    }

    setFlutterwavePending(true);
    const txRef = 'ME-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);

    // Store order data for verification page
    const orderData = {
      email: formData.email,
      amount: convertedTotal,
      currency: selectedCurrency,
      items: cartItems,
      shippingInfo: formData,
    };
    sessionStorage.setItem('flutterwave_order_data', JSON.stringify(orderData));

    window.FlutterwaveCheckout({
      public_key: flwPublicKey,
      tx_ref: txRef,
      amount: convertedTotal,
      currency: selectedCurrency,
      payment_options: 'card, banktransfer, ussd',
      redirect_url: window.location.origin + '/checkout/success',
      customer: {
        email: formData.email,
        phone_number: formData.phone || '',
        name: formData.name,
      },
      customizations: {
        title: 'MODE ÉLARGIE Checkout',
        description: 'Payment for order items',
        logo: '',
      },
      meta: {
        consumer_id: 0,
        consumer_mac: '92a3-4962-a1c8-9c8a',
      },
      onclose: () => {
        setFlutterwavePending(false);
        sessionStorage.removeItem('flutterwave_order_data');
      },
    });
  };

  const onSubmit = (data: CheckoutInfo) => {
    // Use Paystack for Nigerian customers, Flutterwave for international
    if (isNigerian || data.country === 'Nigeria') {
      handlePaystackPayment(data);
    } else {
      handleFlutterwavePay(data);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-semibold mb-4">
            Your cart is empty
          </h2>
          <Button onClick={() => setLocation("/products")}>
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-bold mb-8" data-testid="heading-checkout">
          Checkout
        </h1>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Shipping Form */}
          <div>
            <h2 className="text-2xl font-semibold mb-6">Shipping Information</h2>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem className="relative">
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            {...field} 
                            data-testid="input-address" 
                            onChange={(e) => {
                              field.onChange(e);
                              searchAddress(e.target.value);
                            }}
                            placeholder="Start typing your address..."
                          />
                          {isSearchingAddress && (
                            <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
                          )}
                        </div>
                      </FormControl>
                      {addressSuggestions.length > 0 && (
                        <Card className="absolute z-50 w-full mt-1 shadow-xl border-primary/20 overflow-hidden">
                          <div className="py-1">
                            {addressSuggestions.map((suggestion, i) => (
                              <button
                                key={i}
                                type="button"
                                className="w-full text-left px-4 py-3 hover:bg-primary/5 transition-colors border-b last:border-0 border-border/50 flex flex-col"
                                onClick={() => handleAddressSelect(suggestion)}
                              >
                                <span className="font-medium text-sm">
                                  {suggestion.properties.name || suggestion.properties.street}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {[
                                    suggestion.properties.city || suggestion.properties.town,
                                    suggestion.properties.state,
                                    suggestion.properties.country
                                  ].filter(Boolean).join(', ')}
                                </span>
                              </button>
                            ))}
                          </div>
                        </Card>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City / Town</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-city" placeholder="City or Town" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State/Province</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-state" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Country <Badge variant="outline" className="ml-2 text-xs">Auto-Detected</Badge></FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "w-full justify-between font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                              data-testid="button-country-select"
                            >
                              {field.value
                                ? ALL_COUNTRIES.find(
                                    (country) => country === field.value
                                  )
                                : "Select country"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                          <Command>
                            <CommandInput placeholder="Search country..." className="h-9" />
                            <CommandList>
                              <CommandEmpty>No country found.</CommandEmpty>
                              <CommandGroup>
                                {ALL_COUNTRIES.map((country) => (
                                  <CommandItem
                                    value={country}
                                    key={country}
                                    onSelect={() => {
                                      form.setValue("country", country);
                                    }}
                                  >
                                    {country}
                                    <Check
                                      className={cn(
                                        "ml-auto h-4 w-4",
                                        country === field.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Based on your IP location. You can change this if needed.</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <h2 className="text-2xl font-semibold mt-8 mb-4">Payment Method</h2>

                {/* Location & Currency Detection Info */}
                <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        Location detected: <span className="font-semibold text-black dark:text-white">{detectedCountry || 'Detecting...'}</span>
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Currency automatically selected based on your location. You can change it below.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="text-sm font-medium mb-2 block">
                    Currency 
                    <Badge variant="outline" className="ml-2 text-xs">Auto-Detected</Badge>
                  </label>
                  <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                    <SelectTrigger data-testid="select-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($) - United States, Canada, and others</SelectItem>
                      <SelectItem value="NGN">NGN (₦) - Nigeria</SelectItem>
                      <SelectItem value="EUR">EUR (€) - Europe</SelectItem>
                      <SelectItem value="GBP">GBP (£) - United Kingdom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  {/* Primary Payment Method */}
                  <Button 
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={verifyPaymentMutation.isPending}
                    data-testid={isNigerian ? "button-pay-paystack" : "button-pay-flutterwave"}
                  >
                    {verifyPaymentMutation.isPending || flutterwavePending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {isNigerian ? (
                          <>
                            <CreditCard className="mr-2 h-4 w-4" />
                            Pay with Paystack (₦ {(convertedTotal * 1600).toFixed(0)})
                          </>
                        ) : (
                          <>
                            <Zap className="mr-2 h-4 w-4" />
                            Pay with Flutterwave ({selectedCurrency} {convertedTotal.toFixed(2)})
                          </>
                        )}
                      </>
                    )}
                  </Button>

                  {/* Secondary Payment Method */}
                  {!isNigerian ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      size="lg"
                      onClick={() => {
                        const formData = form.getValues();
                        const validation = checkoutSchema.safeParse(formData);
                        if (!validation.success) {
                          toast({
                            title: "Please complete shipping information",
                            description: "Fill in all required fields before payment.",
                            variant: "destructive",
                          });
                          return;
                        }
                        handlePaystackPayment(formData);
                      }}
                      data-testid="button-pay-paystack-alt"
                    >
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay with Paystack (₦ {(convertedTotal * 1600).toFixed(0)})
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      size="lg"
                      onClick={() => {
                        const formData = form.getValues();
                        const validation = checkoutSchema.safeParse(formData);
                        if (!validation.success) {
                          toast({
                            title: "Please complete shipping information",
                            description: "Fill in all required fields before payment.",
                            variant: "destructive",
                          });
                          return;
                        }
                        handleFlutterwavePay(formData);
                      }}
                      data-testid="button-pay-flutterwave-alt"
                    >
                      <Zap className="mr-2 h-4 w-4" />
                      Pay with Flutterwave ({selectedCurrency} {convertedTotal.toFixed(2)})
                    </Button>
                  )}

                  {checkApplePayAvailability() && (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      size="lg"
                      onClick={() => {
                        const formData = form.getValues();
                        const validation = checkoutSchema.safeParse(formData);
                        if (!validation.success) {
                          toast({
                            title: "Please complete shipping information",
                            description: "Fill in all required fields before payment.",
                            variant: "destructive",
                          });
                          return;
                        }
                        handleApplePay(formData);
                      }}
                      data-testid="button-apple-pay"
                    >
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.05 13.5c-.91 0-1.82-.45-1.82-1.5h2.6c0 .17-.07.33-.18.48-.45.63-1.12 1.02-1.6 1.02zm-4.3-5c.5 0 .9-.4.9-.9s-.4-.9-.9-.9-.9.4-.9.9.4.9.9.9zm8.05 1c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-6.4 9.5c-1.8 0-3.2-1.4-3.2-3.2 0-1.8 1.4-3.2 3.2-3.2s3.2 1.4 3.2 3.2c0 1.8-1.4 3.2-3.2 3.2z"/>
                      </svg>
                      Apple Pay
                    </Button>
                  )}

                  {isGooglePayReady && (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      size="lg"
                      onClick={() => {
                        const formData = form.getValues();
                        const validation = checkoutSchema.safeParse(formData);
                        if (!validation.success) {
                          toast({
                            title: "Please complete shipping information",
                            description: "Fill in all required fields before payment.",
                            variant: "destructive",
                          });
                          return;
                        }
                        handleGooglePay(formData);
                      }}
                      data-testid="button-google-pay"
                    >
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fillOpacity="0.1"/>
                        <path d="M12 11h4.18c.16-1.05.44-2.05.81-3H12V5h6.5c-.5-.38-1.04-.74-1.63-1.02H12V2h-2v2H8.37c-.59.28-1.13.64-1.63 1.02h5.26v3z" fill="#4285F4"/>
                      </svg>
                      Google Pay
                    </Button>
                  )}
                </div>
              </form>
            </Form>
          </div>

          {/* Order Summary */}
          <div>
            <div className="border border-border rounded-lg p-6 sticky top-24">
              <h2 className="text-2xl font-semibold mb-6" data-testid="heading-order-summary">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                {cartItems.map((item) => (
                  <div key={`${item.productId}-${item.variantId}`} className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.title}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span data-testid="text-checkout-subtotal">${subtotal.toFixed(2)}</span>
                </div>

                {/* Shipping Details - Simple list only */}
                <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-md mt-3">
                  <div className="text-sm font-medium mb-2">Shipping Details:</div>
                  {shippingBreakdown.map(({ provider, cost }) => (
                    <div key={provider} className="flex justify-between text-sm text-muted-foreground mb-1">
                      <span>{provider}</span>
                      <span>${cost.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between text-lg font-bold">
                  <span>Total ({selectedCurrency})</span>
                  <span data-testid="text-checkout-total">
                    {selectedCurrency === "NGN" ? "₦" : 
                     selectedCurrency === "EUR" ? "€" :
                     selectedCurrency === "GBP" ? "£" : "$"}
                    {convertedTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-6 p-3 bg-primary/10 rounded-md space-y-2">
                {isNigerian ? (
                  <>
                    <Badge className="mb-2">Default: Paystack</Badge>
                    <p className="text-sm text-muted-foreground">Nigerian shoppers get the fastest checkout with Paystack.</p>
                  </>
                ) : (
                  <>
                    <Badge className="mb-2">Default: Flutterwave</Badge>
                    <p className="text-sm text-muted-foreground">International shoppers get the best rates with Flutterwave.</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
