import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Product } from "@shared/schema";
import { collections, categorizeProduct, getProductsByCollection } from "@/lib/collections";
import ProductCard from "@/components/ProductCard";
import { ChevronRight } from "lucide-react";
import { SiAdidas } from "react-icons/si";
import { Button } from "@/components/ui/button";

export default function CollectionsPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading collections...</p>
        </div>
      </div>
    );
  }

  // Categorize all products
  const categorizedProducts = products?.map(categorizeProduct) || [];

  // If specific collection selected
  if (id) {
    const collection = collections.find(c => c.id === id);
    const collectionProducts = getProductsByCollection(categorizedProducts, id);
    const isAdidas = collection?.id === 'adidas-collection';
    const headerBg = isAdidas ? 'bg-black' : 'bg-primary';
    const headerText = isAdidas ? 'text-white' : 'text-primary-foreground';

    return (
      <div className="min-h-screen bg-background">
        {/* Collection Header */}
        <div className={`${headerBg} ${headerText} py-16 md:py-24`}>
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-4 mb-4">
              {isAdidas && <SiAdidas className="text-5xl" />}
              <h1 className="font-serif text-4xl md:text-5xl font-bold" data-testid="heading-collection-name">
                {collection?.name}
              </h1>
            </div>
            <p className={`text-lg md:text-xl ${isAdidas ? 'opacity-70' : 'opacity-90'} max-w-2xl`}>
              {collection?.description}
            </p>
          </div>
        </div>

        {/* Products Grid */}
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8">
            <p className="text-muted-foreground" data-testid="text-product-count">
              {collectionProducts.length} {collectionProducts.length === 1 ? 'product' : 'products'}
            </p>
          </div>

          {collectionProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {collectionProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-lg text-muted-foreground mb-6">No products in this collection yet.</p>
              <Button onClick={() => setLocation("/collections")} data-testid="button-browse-collections">
                Browse all collections
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show all collections
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-primary text-primary-foreground py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4" data-testid="heading-collections">
            Shop by Collection
          </h1>
          <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
            Explore our curated collections designed to elevate your style
          </p>
        </div>
      </div>

      {/* Collections Grid */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map(collection => {
            const collectionProducts = getProductsByCollection(categorizedProducts, collection.id);
            const firstProduct = collectionProducts[0];
            const isAdidas = collection.id === 'adidas-collection';
            const cardBg = isAdidas ? 'bg-black' : 'bg-muted';
            const overlayBg = isAdidas ? 'from-black/80 via-black/40' : 'from-black/60 via-black/20';

            return (
              <button
                key={collection.id}
                onClick={() => setLocation(`/collections/${collection.id}`)}
                className="group text-left hover-elevate transition-all"
                data-testid={`card-collection-${collection.id}`}
              >
                <div className={`relative aspect-[4/5] ${cardBg} rounded-lg overflow-hidden mb-4`}>
                  {firstProduct?.images[0] ? (
                    <img
                      src={firstProduct.images[0]}
                      alt={collection.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      {isAdidas && <SiAdidas className="text-6xl" />}
                      {!isAdidas && 'No image'}
                    </div>
                  )}
                  <div className={`absolute inset-0 bg-gradient-to-t ${overlayBg} to-transparent`} />
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <div className="flex items-center gap-2 mb-2">
                      {isAdidas && <SiAdidas className="text-2xl" />}
                      <h3 className="text-2xl font-bold">{collection.name}</h3>
                    </div>
                    <p className="text-sm opacity-90">{collectionProducts.length} items</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold group-hover:text-primary transition-colors">
                      {collection.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">{collection.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
