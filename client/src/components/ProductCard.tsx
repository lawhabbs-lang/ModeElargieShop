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
      className="group text-left border border-border rounded-lg overflow-hidden hover-elevate transition-all duration-200 bg-background cursor-pointer"
      data-testid={`card-product-${product.id}`}
      onClick={handleCardClick}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={mainImage}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          data-testid={`img-product-${product.id}`}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
        />
        
        {/* Quick Actions on Hover */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleWishlist}
            className="bg-white p-2 rounded-full shadow-lg hover:bg-primary hover:text-white transition-colors"
            data-testid={`button-wishlist-${product.id}`}
            type="button"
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
      <div className="p-4 space-y-3">
        <h3 
          className="text-base font-medium text-foreground line-clamp-2"
          data-testid={`text-product-title-${product.id}`}
        >
          {product.title}
        </h3>
        
        <div className="flex items-center justify-between">
          <div>
            <p 
              className="text-lg font-bold text-primary"
              data-testid={`text-product-price-${product.id}`}
            >
              ${defaultVariant?.price.toFixed(2)}
            </p>
            {product.variants.length > 1 && (
              <p className="text-xs text-muted-foreground">
                {product.variants.length} options
              </p>
            )}
          </div>

          <Button
            onClick={handleAddToCart}
            size="icon"
            className="rounded-full"
            data-testid={`button-add-to-cart-${product.id}`}
            type="button"
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
