import { CartItem } from "@shared/schema";

const CART_STORAGE_KEY = "mode_elargie_cart";

export const cartStorage = {
  getCart(): CartItem[] {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  setCart(items: CartItem[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  },

  addItem(item: CartItem): CartItem[] {
    const cart = this.getCart();
    const existingIndex = cart.findIndex(
      i => i.productId === item.productId && i.variantId === item.variantId
    );

    if (existingIndex >= 0) {
      cart[existingIndex].quantity += item.quantity;
    } else {
      cart.push(item);
    }

    this.setCart(cart);
    return cart;
  },

  removeItem(productId: string, variantId: string): CartItem[] {
    const cart = this.getCart().filter(
      item => !(item.productId === productId && item.variantId === variantId)
    );
    this.setCart(cart);
    return cart;
  },

  updateQuantity(productId: string, variantId: string, quantity: number): CartItem[] {
    const cart = this.getCart();
    const item = cart.find(
      i => i.productId === productId && i.variantId === variantId
    );

    if (item) {
      item.quantity = Math.max(1, quantity);
      this.setCart(cart);
    }

    return cart;
  },

  clearCart(): void {
    this.setCart([]);
  },

  getTotal(): number {
    return this.getCart().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  getItemCount(): number {
    return this.getCart().reduce((sum, item) => sum + item.quantity, 0);
  }
};
