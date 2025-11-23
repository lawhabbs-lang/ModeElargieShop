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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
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

  // Group variants by size and color
  const sizes = Array.from(new Set(product.variants.map(v => v.size).filter(Boolean)));
  const colors = Array.from(new Set(product.variants.map(v => v.color).filter(Boolean)));

  // Find the matching variant based on selected size AND color
  const selectedVariant = product.variants.find(v => {
    const sizeMatches = !selectedSize || v.size === selectedSize;
    const colorMatches = !selectedColor || v.color === selectedColor;
    return sizeMatches && colorMatches;
  });

  // Check if we need selections and if a valid variant exists
  const needsSizeSelection = sizes.length > 0 && !selectedSize;
  const needsColorSelection = colors.length > 0 && !selectedColor;
  const hasInvalidCombination = (selectedSize || selectedColor) && !selectedVariant;
  const canAddToCart = !needsSizeSelection && !needsColorSelection && selectedVariant;

  const handleAddToCart = () => {
    if (!canAddToCart) {
      const missing = [];
      if (needsSizeSelection) missing.push("size");
      if (needsColorSelection) missing.push("color");
      
      toast({
        title: "Selection Required",
        description: `Please select ${missing.join(" and ")} before adding to cart`,
        variant: "destructive",
      });
      return;
    }

    if (!selectedVariant) {
      toast({
        title: "Variant not available",
        description: "This combination is not available",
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
                {selectedVariant ? (
                  <p className="text-3xl font-bold text-primary" data-testid="text-product-price">
                    ${selectedVariant.price.toFixed(2)}
                  </p>
                ) : (
                  <p className="text-3xl font-bold text-muted-foreground" data-testid="text-product-price">
                    {product.variants[0]?.price ? `$${product.variants[0].price.toFixed(2)}` : 'Select options'}
                  </p>
                )}
                {product.isFeatured && (
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    Featured
                  </Badge>
                )}
              </div>
              {hasInvalidCombination && (
                <p className="text-sm text-destructive mt-2" data-testid="text-invalid-combination">
                  This combination is not available. Please select different options.
                </p>
              )}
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
              <div className="space-y-3 p-4 bg-accent/5 rounded-lg">
                <label className="text-sm font-semibold block">
                  <span className="flex items-center gap-2">
                    Size {needsSizeSelection && <span className="text-destructive text-lg">*</span>}
                    <span className="text-xs text-muted-foreground font-normal">({sizes.length} available)</span>
                  </span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {sizes.map(size => {
                    // Check if this size has available colors with current color selection
                    const sizeHasColor = colors.length === 0 || 
                      (selectedColor && product.variants.some(v => v.size === size && v.color === selectedColor)) ||
                      (!selectedColor && product.variants.some(v => v.size === size));
                    
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size!)}
                        disabled={colors.length > 0 && selectedColor && !sizeHasColor}
                        className={`py-3 px-2 rounded-lg border-2 font-medium transition-all text-center text-sm ${
                          selectedSize === size
                            ? 'border-primary bg-primary text-primary-foreground shadow-md'
                            : !sizeHasColor
                            ? 'border-border bg-muted text-muted-foreground opacity-50 cursor-not-allowed'
                            : 'border-border bg-background hover:border-primary/50 hover:bg-primary/5'
                        }`}
                        data-testid={`button-size-${size}`}
                        title={!sizeHasColor ? 'Not available with selected color' : ''}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color Selector */}
            {colors.length > 0 && (
              <div className="space-y-3 p-4 bg-accent/5 rounded-lg">
                <label className="text-sm font-semibold block">
                  <span className="flex items-center gap-2">
                    Color {needsColorSelection && <span className="text-destructive text-lg">*</span>}
                    <span className="text-xs text-muted-foreground font-normal">({colors.length} available)</span>
                  </span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {colors.map(color => {
                    // Check if this color has available sizes with current size selection
                    const colorHasSize = sizes.length === 0 || 
                      (selectedSize && product.variants.some(v => v.color === color && v.size === selectedSize)) ||
                      (!selectedSize && product.variants.some(v => v.color === color));
                    
                    const isSelected = selectedColor === color;
                    return (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color!)}
                        disabled={sizes.length > 0 && selectedSize && !colorHasSize}
                        className={`px-4 py-2 rounded-full border-2 font-medium transition-all text-sm ${
                          isSelected 
                            ? 'border-primary bg-primary text-primary-foreground shadow-md scale-105' 
                            : !colorHasSize
                            ? 'border-border bg-muted text-muted-foreground opacity-50 cursor-not-allowed'
                            : 'border-border bg-background hover:border-primary/50 hover:bg-primary/5'
                        }`}
                        data-testid={`button-color-${color}`}
                        title={!colorHasSize ? 'Not available with selected size' : ''}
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
                disabled={!canAddToCart}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {hasInvalidCombination ? 'Combination Not Available' : canAddToCart ? 'Add to Cart' : 'Select Options'}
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
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="details">
                <AccordionTrigger data-testid="accordion-details">Product Details</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Provider: {product.provider}</p>
                    <p>Available Variants: {product.variants.length}</p>
                    {selectedVariant && (
                      <>
                        {selectedVariant.size && <p>Size: {selectedVariant.size}</p>}
                        {selectedVariant.color && <p>Color: {selectedVariant.color}</p>}
                      </>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="shipping">
                <AccordionTrigger data-testid="accordion-shipping">Shipping & Returns</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>• Free shipping on orders over $50</p>
                    <p>• Standard delivery: 5-7 business days</p>
                    <p>• Express delivery available</p>
                    <p>• 30-day return policy</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="care">
                <AccordionTrigger data-testid="accordion-care">Care Instructions</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>• Machine wash cold</p>
                    <p>• Tumble dry low</p>
                    <p>• Do not bleach</p>
                    <p>• Iron on low heat if needed</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}
