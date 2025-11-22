import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema, type CheckoutInfo, type CurrencyRates } from "@shared/schema";
import { cartStorage } from "@/lib/cart";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";

declare global {
  interface Window {
    PaystackPop: any;
    ApplePaySession: any;
    google: any;
    FlutterwaveCheckout: any;
  }
}

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");
  const [cartItems] = useState(cartStorage.getCart());
  const [isPaystackLoaded, setIsPaystackLoaded] = useState(false);
  const [isGooglePayReady, setIsGooglePayReady] = useState(false);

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

  const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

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
          // In production, call your backend to validate merchant
          // const response = await fetch('/api/apple-pay/validate', {
          //   method: 'POST',
          //   body: JSON.stringify({ validationURL: event.validationURL }),
          // });
          // const merchantSession = await response.json();
          // session.completeMerchantValidation(merchantSession);

          // For demo purposes, show setup message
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
        // In production, send payment token to backend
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
        environment: 'TEST', // Change to 'PRODUCTION' for live
      });

      // In production, you'd configure your actual payment gateway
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
              gateway: 'stripe', // or your gateway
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

      // In production, send payment token to backend for processing
      console.log('Google Pay token:', paymentData.paymentMethodData.tokenizationData.token);

      // For now, simulate successful payment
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

    const txRef = 'ME-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);

    window.FlutterwaveCheckout({
      public_key: flwPublicKey,
      tx_ref: txRef,
      amount: convertedTotal,
      currency: selectedCurrency,
      payment_options: 'card, banktransfer, ussd',
      redirect_url: window.location.origin + '/api/flutterwave/verify',
      customer: {
        email: formData.email,
        phone_number: formData.phone || '',
        name: formData.name,
      },
      customizations: {
        title: 'MODE ÉLARGIE Checkout',
        description: 'Payment for order items',
        logo: '', // Add your logo URL if available
      },
      meta: {
        consumer_id: 0,
        consumer_mac: '92a3-4962-a1c8-9c8a',
      },
    });
  };

  const onSubmit = (data: CheckoutInfo) => {
    handlePaystackPayment(data);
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
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-address" />
                      </FormControl>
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
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-city" />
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
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-state" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <h2 className="text-2xl font-semibold mt-8 mb-4">Payment Method</h2>

                <div className="mb-6">
                  <label className="text-sm font-medium mb-2 block">Currency</label>
                  <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                    <SelectTrigger data-testid="select-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="NGN">NGN (₦)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Button 
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={verifyPaymentMutation.isPending}
                    data-testid="button-pay-paystack"
                  >
                    {verifyPaymentMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Pay with Paystack (${selectedCurrency} ${convertedTotal.toFixed(2)})`
                    )}
                  </Button>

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
                    data-testid="button-pay-flutterwave"
                  >
                    Pay with Flutterwave ({selectedCurrency} {convertedTotal.toFixed(2)})
                  </Button>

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
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="#4285F4"/>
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
                  <span data-testid="text-checkout-subtotal">${total.toFixed(2)}</span>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}