import { Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { cartStorage } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { toast } = useToast();
  const mainImage = product.images[0] || "/placeholder-product.jpg";
  const defaultVariant = product.variants[0];

  const handleAddToCart = () => {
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

  return (
    <div 
      className="group border border-border rounded-lg overflow-hidden hover-elevate transition-all duration-200"
      data-testid={`card-product-${product.id}`}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={mainImage}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          data-testid={`img-product-${product.id}`}
        />
        
        {/* Provider Badge */}
        <Badge 
          className="absolute top-2 right-2 bg-[#FFD700] text-black border-0"
          data-testid={`badge-provider-${product.id}`}
        >
          {product.provider}
        </Badge>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <h3 
          className="text-xl font-medium text-foreground line-clamp-2"
          data-testid={`text-product-title-${product.id}`}
        >
          {product.title}
        </h3>
        
        <div className="flex items-center justify-between">
          <div>
            <p 
              className="text-2xl font-bold text-foreground"
              data-testid={`text-product-price-${product.id}`}
            >
              ${defaultVariant?.price.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">
              {defaultVariant?.currency}
            </p>
          </div>

          <Button
            onClick={handleAddToCart}
            size="icon"
            className="rounded-full"
            data-testid={`button-add-to-cart-${product.id}`}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
