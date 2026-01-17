import { createContext, useContext, ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Product } from "@shared/schema";

interface ProductContextType {
  products: Product[];
  isLoading: boolean;
  error: Error | null;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const { data: products = [], isLoading, error } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    // Ensure data persists even if query keys change or components unmount
    staleTime: Infinity,
    gcTime: Infinity,
  });

  return (
    <ProductContext.Provider value={{ products, isLoading, error: error as Error | null }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error("useProducts must be used within a ProductProvider");
  }
  return context;
}
