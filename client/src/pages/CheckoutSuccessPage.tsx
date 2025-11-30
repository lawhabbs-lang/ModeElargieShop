import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { cartStorage } from "@/lib/cart";

export default function CheckoutSuccessPage() {
  const [, setLocation] = useLocation();
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<any>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        // Get query parameters from Flutterwave redirect
        const params = new URLSearchParams(window.location.search);
        const txRef = params.get('tx_ref');
        const status = params.get('status');
        const transactionId = params.get('transaction_id');

        if (!txRef || status !== 'successful') {
          setError('Payment verification failed. Please contact support.');
          setLoading(false);
          return;
        }

        // Get stored order data from sessionStorage
        const storedOrderData = sessionStorage.getItem('flutterwave_order_data');
        const orderData = storedOrderData ? JSON.parse(storedOrderData) : {};

        // Verify with backend
        const response = await fetch(
          `/api/flutterwave/verify?tx_ref=${txRef}&status=${status}&transaction_id=${transactionId}&email=${encodeURIComponent(orderData.email || '')}&amount=${orderData.amount || ''}&items=${encodeURIComponent(JSON.stringify(orderData.items || []))}&shippingInfo=${encodeURIComponent(JSON.stringify(orderData.shippingInfo || {}))}`,
          {
            method: 'GET',
            headers: { 
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Payment verification failed');
        }

        const data = await response.json();
        
        setOrderDetails({
          reference: txRef,
          amount: orderData.amount || data.transaction?.amount,
          email: orderData.email || data.transaction?.customer?.email,
          items: orderData.items || [],
          shippingInfo: orderData.shippingInfo || {},
        });

        setVerified(true);
        cartStorage.clearCart();
        window.dispatchEvent(new Event('cartUpdated'));
        sessionStorage.removeItem('flutterwave_order_data');
      } catch (err: any) {
        console.error('Payment verification error:', err);
        setError(err.message || 'Failed to verify payment');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg text-muted-foreground">Verifying your payment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md mx-auto text-center p-6">
          <AlertCircle className="h-16 w-16 mx-auto mb-4 text-red-500" />
          <h1 className="text-2xl font-bold mb-2">Payment Verification Failed</h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => setLocation('/cart')} variant="outline">
              Back to Cart
            </Button>
            <Button onClick={() => setLocation('/')}>
              Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-950 dark:to-gray-900">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8 md:p-12">
          <div className="text-center mb-8">
            <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Payment Successful!</h1>
            <p className="text-muted-foreground text-lg">Thank you for your order</p>
          </div>

          {/* Order Details */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Order Details</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Reference:</span>
                <span className="font-mono font-semibold">{orderDetails?.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email:</span>
                <span className="text-right">{orderDetails?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Amount:</span>
                <span className="font-bold text-lg text-primary">${orderDetails?.amount?.toFixed(2)}</span>
              </div>
            </div>

            {/* Items List */}
            {orderDetails?.items && orderDetails.items.length > 0 && (
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 className="font-semibold mb-3">Items Ordered:</h3>
                <ul className="space-y-2">
                  {orderDetails.items.map((item: any, idx: number) => (
                    <li key={idx} className="flex justify-between text-sm">
                      <span>{item.title} x{item.quantity}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Shipping Info */}
            {orderDetails?.shippingInfo && Object.keys(orderDetails.shippingInfo).length > 0 && (
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                <h3 className="font-semibold mb-3">Shipping Address:</h3>
                <p className="text-sm space-y-1">
                  {orderDetails.shippingInfo.name && <div>{orderDetails.shippingInfo.name}</div>}
                  {orderDetails.shippingInfo.address && <div>{orderDetails.shippingInfo.address}</div>}
                  {(orderDetails.shippingInfo.city || orderDetails.shippingInfo.state) && (
                    <div>{orderDetails.shippingInfo.city}, {orderDetails.shippingInfo.state}</div>
                  )}
                  {orderDetails.shippingInfo.country && <div>{orderDetails.shippingInfo.country}</div>}
                </p>
              </div>
            )}
          </div>

          {/* Confirmation Message */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-8">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              📧 A confirmation email has been sent to <strong>{orderDetails?.email}</strong>. 
              Please check your inbox for order details and tracking information.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => setLocation('/')} 
              size="lg"
              className="sm:flex-1"
            >
              Continue Shopping
            </Button>
            <Button 
              onClick={() => window.print()} 
              variant="outline"
              size="lg"
              className="sm:flex-1"
            >
              Print Receipt
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
