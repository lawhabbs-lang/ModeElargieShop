import { Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Heart } from "lucide-react";
import { cartStorage } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const mainImage = product.images[0] || "/placeholder-product.jpg";
  const optimizedImage = mainImage.startsWith('http') 
    ? `/api/optimize-image?url=${encodeURIComponent(mainImage)}&w=400&q=75`
    : mainImage;
  const defaultVariant = product.variants[0];

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!defaultVariant) {
      toast({
        title: "Error",
        description: "This product has no available variants",
        variant: "destructive"
      });
      return;
    }

    cartStorage.addItem({
      productId: product.id,
      variantId: defaultVariant.id,
      provider: product.provider,
      title: product.title,
      image: mainImage,
      price: defaultVariant.price,
      currency: defaultVariant.currency,
      quantity: 1
    });

    window.dispatchEvent(new Event('cartUpdated'));

    toast({
      title: "Added to cart",
      description: `${product.title} has been added to your cart`,
    });
  };

  const handleCardClick = () => {
    setLocation(`/product/${product.id}`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast({ title: "Added to wishlist!" });
  };

  return (
    <div 
      className="group text-left border border-border rounded-lg overflow-hidden hover-elevate transition-all duration-200 bg-background cursor-pointer h-full flex flex-col"
      data-testid={`card-product-${product.id}`}
      onClick={handleCardClick}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-muted flex-shrink-0">
        <img
          src={optimizedImage}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          data-testid={`img-product-${product.id}`}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
        />
        
        {/* Quick Actions - Always Visible on Mobile */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleWishlist}
            className="bg-white/90 p-2 rounded-full shadow-lg hover:bg-primary hover:text-white transition-colors active:scale-95"
            data-testid={`button-wishlist-${product.id}`}
            type="button"
            aria-label="Add to wishlist"
          >
            <Heart className="w-4 h-4" />
          </button>
        </div>

        {/* Featured Badge */}
        {product.isFeatured && (
          <Badge 
            className="absolute top-3 left-3 bg-primary text-primary-foreground"
            data-testid={`badge-featured-${product.id}`}
          >
            Featured
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="p-3 sm:p-4 space-y-3 flex-grow flex flex-col justify-between">
        <div>
          <h3 
            className="text-sm sm:text-base font-semibold text-foreground line-clamp-2 leading-tight"
            data-testid={`text-product-title-${product.id}`}
          >
            {product.title}
          </h3>
        </div>
        
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1">
            <p 
              className="text-base sm:text-lg font-bold text-primary"
              data-testid={`text-product-price-${product.id}`}
            >
              ${defaultVariant?.price.toFixed(2)}
            </p>
            {defaultVariant?.colorOptionType && (
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5 font-medium">
                {defaultVariant.colorOptionType}
              </p>
            )}
            {product.variants.length > 1 && (
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {product.variants.length} option{product.variants.length !== 1 ? 's' : ''}
              </p>
            )}
          </div>

          <Button
            onClick={handleAddToCart}
            size="icon"
            className="rounded-full flex-shrink-0 active:scale-95 transition-transform"
            data-testid={`button-add-to-cart-${product.id}`}
            type="button"
            aria-label={`Add ${product.title} to cart`}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
