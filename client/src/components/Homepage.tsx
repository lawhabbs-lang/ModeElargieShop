import Hero from "./Hero";
import EmailSubscribeModal from "./EmailSubscribeModal";
import { useProducts } from "@/contexts/ProductContext";
import { collections, categorizeProduct, getProductsByCollection } from "@/lib/collections";
import ProductCard from "./ProductCard";
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import { SiAdidas } from "react-icons/si";
import { Button } from "./ui/button";

import { ReviewsSection } from "./ReviewsSection";

export default function Homepage() {
  const { products, isLoading, error } = useProducts();

  console.log('[Homepage] Render:', { productsCount: products?.length, isLoading, hasError: !!error });

  if (isLoading && (!products || products.length === 0)) {
    return (
      <div className="min-h-screen">
        <Hero />
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center py-12">
            <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading our exclusive collections...</p>
          </div>
        </section>
        <EmailSubscribeModal />
      </div>
    );
  }

  if (error && (!products || products.length === 0)) {
    return (
      <div className="min-h-screen">
        <Hero />
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center py-12">
            <p className="text-destructive mb-4 text-lg font-medium">Failed to load products.</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Refresh Page
            </Button>
          </div>
        </section>
        <EmailSubscribeModal />
      </div>
    );
  }

  const categorizedProducts = products?.map(categorizeProduct) || [];
  const hasProducts = categorizedProducts.length > 0;

  return (
    <div className="min-h-screen">
      <Hero />

      {/* Featured Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4" data-testid="heading-collections">
            Shop by Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore our curated collections designed to elevate your style
          </p>
        </div>

        {!hasProducts ? (
          <div className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/30">
            <p className="text-muted-foreground text-lg mb-2">No products available right now.</p>
            <p className="text-muted-foreground text-sm">Our new collection is launching soon. Check back shortly!</p>
          </div>
        ) : (
          <div className="space-y-20">
            {collections.map(collection => {
              const collectionProducts = getProductsByCollection(categorizedProducts, collection.id);
              const featuredProducts = collectionProducts.slice(0, 4);

              if (featuredProducts.length === 0) return null;

              return (
                <div key={collection.id} data-testid={`section-collection-${collection.id}`}>
                  {/* Collection Header */}
                  <div className="bg-gradient-to-r from-primary/10 to-accent/10 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-8 rounded-lg">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          {collection.id === 'adidas-collection' && <SiAdidas className="text-4xl" />}
                          <h3 className="text-2xl md:text-3xl font-bold">
                            {collection.name}
                          </h3>
                        </div>
                        <p className="text-muted-foreground">
                          {collection.description}
                        </p>
                      </div>
                      <Link href={`/collections/${collection.id}`}>
                        <button className="group flex items-center gap-2 text-primary transition-all hover:gap-3" data-testid={`link-collection-${collection.id}`}>
                          <span className="font-medium">View All</span>
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </Link>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {featuredProducts.map(product => (
                        <ProductCard key={`${product.provider}-${product.id}`} product={product} />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Shop All CTA */}
        <div className="text-center mt-16">
          <Link href="/collections">
            <Button size="lg" data-testid="button-shop-all-collections">
              Browse All Collections
            </Button>
          </Link>
        </div>
      </section>

      <ReviewsSection />

      <EmailSubscribeModal />
    </div>
  );
}
