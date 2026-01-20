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
    staleTime: 0, // Disable stale time to ensure data is always fresh on mount/nav
    gcTime: 1000 * 60 * 30, // 30 minutes in memory
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    refetchOnMount: "always", // Force refetch when a component using this context mounts
    refetchOnWindowFocus: true,
  });

  // Log state for debugging
  useEffect(() => {
    console.log('[ProductContext] state:', { 
      productsCount: products.length, 
      isLoading, 
      isFetching, 
      hasError: !!error 
    });
  }, [products.length, isLoading, isFetching, error]);

  // Force a refetch if products are empty but not loading/fetching
  useEffect(() => {
    if (!isLoading && !isFetching && products.length === 0 && !error) {
      console.log("[ProductContext] Products array empty, triggering immediate refetch...");
      refetch();
    }
  }, [isLoading, isFetching, products.length, error, refetch]);

  return (
    <ProductContext.Provider value={{ products, isLoading: isLoading || (isFetching && products.length === 0), error: error as Error | null }}>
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
