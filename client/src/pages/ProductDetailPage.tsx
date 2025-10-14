import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Product } from "@shared/schema";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Heart, Share2, ChevronLeft, ChevronRight } from "lucide-react";
import { cartStorage } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading product...</p>
        </div>
      </div>
    );
  }

  const product = products?.find(p => p.id === id);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
          <Button onClick={() => setLocation("/products")} data-testid="button-back-products">
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  const selectedVariant = product.variants.find(v => v.id === selectedVariantId) || product.variants[0];

  const handleAddToCart = () => {
    if (!selectedVariant) {
      toast({
        title: "Please select a variant",
        description: "Choose size and color before adding to cart",
        variant: "destructive",
      });
      return;
    }

    cartStorage.addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      provider: product.provider,
      title: product.title,
      image: product.images[0] || '',
      price: selectedVariant.price,
      currency: selectedVariant.currency,
      quantity: quantity,
    });

    toast({
      title: "Added to cart!",
      description: `${quantity} × ${product.title} added to your cart`,
    });

    window.dispatchEvent(new Event('cartUpdated'));
  };

  const nextImage = () => {
    setSelectedImageIndex((prev) => 
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => 
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  // Group variants by size and color
  const sizes = Array.from(new Set(product.variants.map(v => v.size).filter(Boolean)));
  const colors = Array.from(new Set(product.variants.map(v => v.color).filter(Boolean)));

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-4">
        <button
          onClick={() => setLocation("/products")}
          className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-back-breadcrumb"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Products
        </button>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square bg-muted rounded-lg overflow-hidden group">
              {product.images.length > 0 ? (
                <>
                  <img
                    src={product.images[selectedImageIndex]}
                    alt={product.title}
                    className="w-full h-full object-cover"
                    data-testid={`img-product-main-${selectedImageIndex}`}
                  />
                  {product.images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid="button-prev-image"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid="button-next-image"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </button>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  No image available
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImageIndex === idx ? 'border-primary' : 'border-transparent'
                    }`}
                    data-testid={`button-thumbnail-${idx}`}
                  >
                    <img
                      src={img}
                      alt={`${product.title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-product-title">
                {product.title}
              </h1>
              <div className="flex items-center gap-4">
                <p className="text-3xl font-bold text-primary" data-testid="text-product-price">
                  ${selectedVariant?.price.toFixed(2)}
                </p>
                {product.isFeatured && (
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    Featured
                  </Badge>
                )}
              </div>
            </div>

            {product.description && (
              <div className="prose max-w-none">
                <p className="text-muted-foreground" data-testid="text-product-description">
                  {product.description}
                </p>
              </div>
            )}

            {/* Size Selector */}
            {sizes.length > 0 && (
              <div className="space-y-3">
                <label className="text-sm font-medium">Size</label>
                <Select
                  value={selectedVariant?.size || ''}
                  onValueChange={(size) => {
                    const variant = product.variants.find(v => v.size === size);
                    if (variant) setSelectedVariantId(variant.id);
                  }}
                >
                  <SelectTrigger className="w-full" data-testid="select-size">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {sizes.map(size => (
                      <SelectItem key={size} value={size!} data-testid={`option-size-${size}`}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Color Selector */}
            {colors.length > 0 && (
              <div className="space-y-3">
                <label className="text-sm font-medium">Color</label>
                <div className="flex flex-wrap gap-3">
                  {colors.map(color => {
                    const variant = product.variants.find(v => v.color === color);
                    const isSelected = selectedVariant?.color === color;
                    return (
                      <button
                        key={color}
                        onClick={() => variant && setSelectedVariantId(variant.id)}
                        className={`px-4 py-2 rounded-lg border-2 transition-all ${
                          isSelected ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
                        }`}
                        data-testid={`button-color-${color}`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Quantity</label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  data-testid="button-decrease-quantity"
                >
                  -
                </Button>
                <span className="text-lg font-medium w-12 text-center" data-testid="text-quantity">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  data-testid="button-increase-quantity"
                >
                  +
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                size="lg"
                className="w-full"
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
              
              <div className="flex gap-3">
                <Button variant="outline" size="lg" className="flex-1" data-testid="button-wishlist">
                  <Heart className="w-5 h-5 mr-2" />
                  Wishlist
                </Button>
                <Button variant="outline" size="lg" className="flex-1" data-testid="button-share">
                  <Share2 className="w-5 h-5 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Product Details Accordion */}
            <div className="border-t pt-6 space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Product Details</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>Provider: {product.provider}</li>
                  <li>Available variants: {product.variants.length}</li>
                  {product.collection && <li>Collection: {product.collection.replace(/-/g, ' ')}</li>}
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">Shipping & Returns</h3>
                <p className="text-sm text-muted-foreground">
                  Free shipping on orders over $50. Easy returns within 30 days.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products
              ?.filter(p => p.collection === product.collection && p.id !== product.id)
              .slice(0, 4)
              .map(relatedProduct => (
                <button
                  key={relatedProduct.id}
                  onClick={() => {
                    setLocation(`/product/${relatedProduct.id}`);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group text-left"
                  data-testid={`card-related-${relatedProduct.id}`}
                >
                  <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-3">
                    <img
                      src={relatedProduct.images[0]}
                      alt={relatedProduct.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-medium line-clamp-2 mb-1">{relatedProduct.title}</h3>
                  <p className="text-primary font-semibold">${relatedProduct.price.toFixed(2)}</p>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
