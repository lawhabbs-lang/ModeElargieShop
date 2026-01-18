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
  const { data: products = [], isLoading, error, refetch, isFetching } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    staleTime: 1000 * 60 * 5, // 5 minutes cache
    gcTime: 1000 * 60 * 30, // 30 minutes in memory
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Force a refetch if products are empty but not loading/fetching
  useEffect(() => {
    if (!isLoading && !isFetching && products.length === 0 && !error) {
      console.log("Products array empty, triggering background refetch...");
      const timer = setTimeout(() => {
        refetch();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isLoading, isFetching, products.length, error, refetch]);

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
