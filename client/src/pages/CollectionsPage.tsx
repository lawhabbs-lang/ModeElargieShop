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

    return (
      <div className="min-h-screen bg-background">
        {/* Collection Header */}
        <div className="bg-primary text-primary-foreground py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-4 mb-4">
              {collection?.id === 'adidas-collection' && <SiAdidas className="text-5xl" />}
              <h1 className="font-serif text-4xl md:text-5xl font-bold" data-testid="heading-collection-name">
                {collection?.name}
              </h1>
            </div>
            <p className="text-lg md:text-xl opacity-90 max-w-2xl">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-max">
          {collections.map((collection, index) => {
            const collectionProducts = getProductsByCollection(categorizedProducts, collection.id);
            const firstProduct = collectionProducts[0];
            const isLastAndOdd = index === collections.length - 1 && collections.length % 2 === 1;
            const isLuxuryWatch = collection.id === 'luxury-watch-brand';

            return (
              <button
                key={collection.id}
                onClick={() => setLocation(`/collections/${collection.id}`)}
                className={`group text-left hover-elevate transition-all ${isLastAndOdd ? 'md:col-span-2 lg:col-span-1' : ''} ${isLuxuryWatch ? 'ring-1 ring-primary/30 rounded-md shadow-lg' : ''}`}
                data-testid={`card-collection-${collection.id}`}
              >
                <div className={`relative bg-muted rounded-md overflow-hidden mb-3 ${isLuxuryWatch ? 'aspect-[6/1.5]' : 'aspect-[4/5]'}`}>
                  {firstProduct?.images[0] ? (
                    <img
                      src={firstProduct.images[0]}
                      alt={collection.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-gradient-to-br from-muted to-muted/50">
                      {collection.id === 'adidas-collection' && <SiAdidas className="text-6xl" />}
                      {collection.id === 'luxury-watch-brand' && <span className="text-3xl font-serif">⌚</span>}
                      {collection.id !== 'adidas-collection' && collection.id !== 'luxury-watch-brand' && 'No image'}
                    </div>
                  )}
                  <div className={`absolute inset-0 ${isLuxuryWatch ? 'bg-gradient-to-r from-black/60 via-black/20 to-black/40' : 'bg-gradient-to-t from-black/60 via-black/20 to-transparent'}`} />
                  <div className={`absolute ${isLuxuryWatch ? 'inset-0 flex items-center pl-6' : 'bottom-0 left-0 right-0 p-6'} text-white`}>
                    <div className={isLuxuryWatch ? 'flex-1' : ''}>
                      <div className={`flex items-center gap-2 ${isLuxuryWatch ? 'mb-0' : 'mb-2'}`}>
                        {collection.id === 'adidas-collection' && <SiAdidas className="text-2xl" />}
                        {isLuxuryWatch && <span className="text-lg opacity-80">✨</span>}
                        <h3 className={`font-bold tracking-wide ${isLuxuryWatch ? 'text-xl' : 'text-2xl'}`}>{collection.name}</h3>
                      </div>
                      {!isLuxuryWatch && <p className="text-sm opacity-90">{collectionProducts.length} {collectionProducts.length === 1 ? 'item' : 'items'}</p>}
                    </div>
                    {isLuxuryWatch && <span className="text-xs font-light opacity-75 mr-4">{collectionProducts.length} {collectionProducts.length === 1 ? 'item' : 'items'}</span>}
                  </div>
                </div>
                {!isLuxuryWatch && (
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold group-hover:text-primary transition-colors">
                        {collection.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">{collection.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0 ml-2" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
