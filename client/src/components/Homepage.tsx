import Hero from "./Hero";
import EmailSubscribeModal from "./EmailSubscribeModal";
import { useQuery } from "@tanstack/react-query";
import { Product } from "@shared/schema";
import { collections, categorizeProduct, getProductsByCollection } from "@/lib/collections";
import ProductCard from "./ProductCard";
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import { SiAdidas } from "react-icons/si";
import { Button } from "./ui/button";

export default function Homepage() {
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  const categorizedProducts = products?.map(categorizeProduct) || [];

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

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading collections...</p>
          </div>
        ) : (
          <div className="space-y-20">
            {collections.map(collection => {
              const collectionProducts = getProductsByCollection(categorizedProducts, collection.id);
              const featuredProducts = collectionProducts.slice(0, 4);

              if (featuredProducts.length === 0) return null;

              // Special styling for Adidas collection
              const isAdidas = collection.id === 'adidas-collection';
              const bgClass = isAdidas ? 'bg-black' : 'bg-gradient-to-r from-primary/10 to-accent/10';
              const textClass = isAdidas ? 'text-white' : '';

              return (
                <div key={collection.id} data-testid={`section-collection-${collection.id}`}>
                  {/* Collection Header with special Adidas styling */}
                  <div className={`${bgClass} ${textClass} -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-8 rounded-lg`}>
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          {isAdidas && <SiAdidas className="text-4xl" />}
                          <h3 className={`text-2xl md:text-3xl font-bold ${textClass}`}>
                            {collection.name}
                          </h3>
                        </div>
                        <p className={isAdidas ? 'text-white/80' : 'text-muted-foreground'}>
                          {collection.description}
                        </p>
                      </div>
                      <Link href={`/collections/${collection.id}`}>
                        <button className={`group flex items-center gap-2 ${isAdidas ? 'text-white hover:text-white/80' : 'text-primary'} transition-all hover:gap-3`} data-testid={`link-collection-${collection.id}`}>
                          <span className="font-medium">View All</span>
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </Link>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {featuredProducts.map(product => (
                        <ProductCard key={product.id} product={product} />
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

      <EmailSubscribeModal />
    </div>
  );
}
