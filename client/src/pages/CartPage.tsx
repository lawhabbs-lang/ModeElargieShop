import { useState, useEffect } from "react";
import { Link } from "wouter";
import { cartStorage } from "@/lib/cart";
import { CartItem } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { useShippingRates } from "@/hooks/useShippingRates";
import { Trash2, Plus, Minus } from "lucide-react";
import { calculateTotalShipping, getShippingBreakdown } from "@/lib/shipping";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [country, setCountry] = useState<string>('Nigeria');

  useEffect(() => {
    setCartItems(cartStorage.getCart());

    const handleCartUpdate = () => {
      setCartItems(cartStorage.getCart());
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  // For cart page, we use a default address since it's not a full checkout
  const { rate: mixedProviderRate } = useShippingRates(
    cartItems,
    country,
    'Customer',
    'Shipping Address',
    country,
    country
  );

  const updateQuantity = (productId: string, variantId: string, delta: number) => {
    const item = cartItems.find(i => i.productId === productId && i.variantId === variantId);
    if (item) {
      const newQuantity = item.quantity + delta;
      if (newQuantity > 0) {
        cartStorage.updateQuantity(productId, variantId, newQuantity);
        setCartItems(cartStorage.getCart());
        window.dispatchEvent(new Event('cartUpdated'));
      }
    }
  };

  const removeItem = (productId: string, variantId: string) => {
    cartStorage.removeItem(productId, variantId);
    setCartItems(cartStorage.getCart());
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingCost = calculateTotalShipping(cartItems, country, mixedProviderRate || undefined);
  const shippingBreakdown = getShippingBreakdown(cartItems, country, mixedProviderRate || undefined);
  const total = subtotal + shippingCost;

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-semibold mb-4" data-testid="heading-empty-cart">
            Your Cart is Empty
          </h2>
          <p className="text-muted-foreground mb-8">
            Start shopping to add items to your cart
          </p>
          <Link href="/products">
            <Button data-testid="button-continue-shopping">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-bold mb-8" data-testid="heading-cart">
          Shopping Cart
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex gap-4 p-4 border border-border rounded-lg"
                data-testid={`cart-item-${item.productId}`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-24 h-24 object-cover rounded-md"
                  data-testid={`img-cart-item-${item.productId}`}
                  loading="lazy"
                  decoding="async"
                />

                <div className="flex-1">
                  <h3 className="font-medium text-lg mb-1" data-testid={`text-cart-item-title-${item.productId}`}>
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {item.provider}
                  </p>
                  <p className="text-lg font-bold" data-testid={`text-cart-item-price-${item.productId}`}>
                    ${item.price.toFixed(2)}
                  </p>
                </div>

                <div className="flex flex-col items-end justify-between">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(item.productId, item.variantId)}
                    data-testid={`button-remove-${item.productId}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                      data-testid={`button-decrease-${item.productId}`}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-medium" data-testid={`text-quantity-${item.productId}`}>
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                      data-testid={`button-increase-${item.productId}`}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="border border-border rounded-lg p-6 sticky top-24">
              <h2 className="font-serif text-2xl font-semibold mb-6" data-testid="heading-order-summary">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium" data-testid="text-subtotal">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                
                {/* Country Selection */}
                <div className="mb-3">
                  <label className="text-sm font-medium block mb-1">Shipping to:</label>
                  <input
                    type="text"
                    placeholder="Enter country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-border rounded-md bg-background"
                    data-testid="input-ship-country"
                  />
                </div>

                {/* Shipping Breakdown */}
                <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-md">
                  <div className="text-sm font-medium mb-2">Shipping by Source ({country}):</div>
                  {shippingBreakdown.map(({ provider, cost }) => (
                    <div key={provider} className="flex justify-between text-sm text-muted-foreground mb-1">
                      <span>{provider}</span>
                      <span>${cost.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Shipping</span>
                  <span className="font-medium" data-testid="text-shipping">
                    ${shippingCost.toFixed(2)}
                  </span>
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span data-testid="text-total">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <Link href="/checkout">
                <Button className="w-full" size="lg" data-testid="button-checkout">
                  Proceed to Checkout
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
