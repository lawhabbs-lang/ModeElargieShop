import { useQuery } from "@tanstack/react-query";
import { Product } from "@shared/schema";
import ProductCard from "./ProductCard";
import { Loader2 } from "lucide-react";
import { categorizeProduct } from "@/lib/collections";

interface ProductGridProps {
  searchQuery?: string;
}

export default function ProductGrid({ searchQuery = "" }: ProductGridProps) {
  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20" data-testid="loading-products">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading amazing products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20" data-testid="error-products">
        <p className="text-destructive">Failed to load products. Please try again later.</p>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-20" data-testid="empty-products">
        <p className="text-muted-foreground">No products available at the moment.</p>
      </div>
    );
  }

  // Categorize products before displaying
  const categorizedProducts = products.map(categorizeProduct);

  // Filter products based on search query
  const filteredProducts = searchQuery.trim()
    ? categorizedProducts.filter((product) =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.collection?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : categorizedProducts;

  if (filteredProducts.length === 0 && searchQuery.trim()) {
    return (
      <div className="text-center py-20" data-testid="no-search-results">
        <p className="text-muted-foreground text-lg mb-2">No products found for "{searchQuery}"</p>
        <p className="text-muted-foreground text-sm">Try searching with different keywords or browse all products.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {filteredProducts.map((product) => (
        <ProductCard key={`${product.provider}-${product.id}`} product={product} />
      ))}
    </div>
  );
}
