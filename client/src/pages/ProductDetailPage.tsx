import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Product, Variant } from "@shared/schema";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Heart, Share2, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { cartStorage } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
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

  // Get all unique sizes and colors
  const allSizes = Array.from(new Set(product.variants.map(v => v.size).filter(Boolean)));
  const allColors = Array.from(new Set(product.variants.map(v => v.color).filter(Boolean)));

  // Get available sizes for the selected color (or all if no color selected)
  const availableSizesForColor = useMemo(() => {
    if (!selectedColor) return allSizes;
    return Array.from(new Set(
      product.variants
        .filter(v => v.color === selectedColor)
        .map(v => v.size)
        .filter(Boolean)
    ));
  }, [selectedColor, product.variants, allSizes]);

  // Get available colors for the selected size (or all if no size selected)
  const availableColorsForSize = useMemo(() => {
    if (!selectedSize) return allColors;
    return Array.from(new Set(
      product.variants
        .filter(v => v.size === selectedSize)
        .map(v => v.color)
        .filter(Boolean)
    ));
  }, [selectedSize, product.variants, allColors]);

  // Find matching variant based on exact size AND color
  const selectedVariant = useMemo(() => {
    return product.variants.find(v => {
      const sizeMatches = !selectedSize || v.size === selectedSize;
      const colorMatches = !selectedColor || v.color === selectedColor;
      return sizeMatches && colorMatches;
    });
  }, [selectedSize, selectedColor, product.variants]);

  // Check if we have valid selections
  const needsSizeSelection = allSizes.length > 0 && !selectedSize;
  const needsColorSelection = allColors.length > 0 && !selectedColor;
  const hasInvalidCombination = (selectedSize || selectedColor) && !selectedVariant;
  const isOutOfStock = selectedVariant && !selectedVariant.inStock;
  const canAddToCart = !needsSizeSelection && !needsColorSelection && selectedVariant && !isOutOfStock;

  // Display price and compare at price
  const displayPrice = selectedVariant?.price || product.variants[0]?.price || 0;
  const displayCompareAtPrice = selectedVariant?.compareAtPrice || product.compareAtPrice;
  const showDiscount = displayCompareAtPrice && displayCompareAtPrice > displayPrice;

  const handleAddToCart = () => {
    if (!canAddToCart) {
      const missing = [];
      if (needsSizeSelection) missing.push("size");
      if (needsColorSelection) missing.push("color");
      if (isOutOfStock) {
        toast({
          title: "Out of Stock",
          description: "This variant is currently out of stock",
          variant: "destructive",
        });
        return;
      }
      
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

  // Convert hex color to RGB for better swatch display
  const getColorStyle = (color: string) => {
    // Try to parse as hex
    if (color.startsWith('#')) {
      return { backgroundColor: color };
    }
    // Common color names mapping
    const colorMap: Record<string, string> = {
      'black': '#000000',
      'white': '#ffffff',
      'red': '#ef4444',
      'blue': '#3b82f6',
      'green': '#22c55e',
      'yellow': '#eab308',
      'purple': '#a855f7',
      'pink': '#ec4899',
      'orange': '#f97316',
      'gray': '#6b7280',
      'grey': '#6b7280',
      'brown': '#92400e',
      'navy': '#001f3f',
      'cream': '#fffdd0',
      'beige': '#f5f5dc',
    };
    const hexColor = colorMap[color.toLowerCase()] || '#cccccc';
    return { backgroundColor: hexColor };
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
                        type="button"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid="button-next-image"
                        type="button"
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
                    type="button"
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
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  {showDiscount && (
                    <p className="text-lg text-muted-foreground line-through" data-testid="text-compare-price">
                      ${displayCompareAtPrice?.toFixed(2)}
                    </p>
                  )}
                  <p className={`text-3xl font-bold ${showDiscount ? 'text-primary' : ''}`} data-testid="text-product-price">
                    ${displayPrice.toFixed(2)}
                  </p>
                </div>
                {showDiscount && (
                  <Badge className="bg-destructive/10 text-destructive" data-testid="badge-discount">
                    {Math.round(((displayCompareAtPrice! - displayPrice) / displayCompareAtPrice!) * 100)}% OFF
                  </Badge>
                )}
                {product.isFeatured && (
                  <Badge variant="secondary" className="bg-primary/10 text-primary" data-testid="badge-featured">
                    Featured
                  </Badge>
                )}
              </div>
              {hasInvalidCombination && (
                <p className="text-sm text-destructive mt-2" data-testid="text-invalid-combination">
                  This combination is not available. Please select different options.
                </p>
              )}
              {isOutOfStock && (
                <p className="text-sm text-destructive mt-2" data-testid="text-out-of-stock">
                  This variant is out of stock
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
            {allSizes.length > 0 && (
              <div className="space-y-3 p-4 bg-accent/5 rounded-lg border border-border">
                <label className="text-sm font-semibold block">
                  <span className="flex items-center gap-2">
                    Size {needsSizeSelection && <span className="text-destructive text-lg" data-testid="indicator-size-required">*</span>}
                  </span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {allSizes.map(size => {
                    const isAvailable = availableSizesForColor.includes(size);
                    const isSelected = selectedSize === size;
                    
                    return (
                      <button
                        key={size}
                        onClick={() => isAvailable && setSelectedSize(size!)}
                        disabled={!isAvailable}
                        className={`py-3 px-2 rounded-lg border-2 font-medium transition-all text-center text-sm relative ${
                          isSelected
                            ? 'border-primary bg-primary text-primary-foreground shadow-md'
                            : isAvailable
                            ? 'border-border bg-background hover:border-primary/50 hover:bg-primary/5 cursor-pointer'
                            : 'border-border/50 bg-muted/50 text-muted-foreground opacity-50 cursor-not-allowed'
                        }`}
                        data-testid={`button-size-${size}`}
                        type="button"
                      >
                        {size}
                        {isSelected && <Check className="w-4 h-4 absolute top-1 right-1" />}
                      </button>
                    );
                  })}
                </div>
                {selectedSize && !availableSizesForColor.includes(selectedSize) && (
                  <p className="text-xs text-muted-foreground mt-2">Size not available with selected color</p>
                )}
              </div>
            )}

            {/* Color Selector with Swatches */}
            {allColors.length > 0 && (
              <div className="space-y-3 p-4 bg-accent/5 rounded-lg border border-border">
                <label className="text-sm font-semibold block">
                  <span className="flex items-center gap-2">
                    Color {needsColorSelection && <span className="text-destructive text-lg" data-testid="indicator-color-required">*</span>}
                  </span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {allColors.map(color => {
                    const isAvailable = availableColorsForSize.includes(color);
                    const isSelected = selectedColor === color;
                    
                    return (
                      <button
                        key={color}
                        onClick={() => isAvailable && setSelectedColor(color!)}
                        disabled={!isAvailable}
                        className="flex flex-col items-center gap-1 group"
                        data-testid={`button-color-${color}`}
                        type="button"
                      >
                        {/* Swatch */}
                        <div
                          className={`w-12 h-12 rounded-full border-4 transition-all ${
                            isSelected
                              ? 'border-primary shadow-lg scale-110'
                              : isAvailable
                              ? 'border-border group-hover:border-primary/50 group-hover:scale-105 cursor-pointer'
                              : 'border-border/50 opacity-50 cursor-not-allowed'
                          }`}
                          style={getColorStyle(color)}
                          data-testid={`swatch-${color}`}
                        >
                          {isSelected && (
                            <div className="w-full h-full rounded-full flex items-center justify-center">
                              <Check className="w-5 h-5 text-white drop-shadow-md" />
                            </div>
                          )}
                        </div>
                        {/* Label */}
                        <span className={`text-xs text-center font-medium transition-colors ${
                          isSelected ? 'text-primary' : isAvailable ? 'text-foreground' : 'text-muted-foreground'
                        }`}>
                          {color}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {selectedColor && !availableColorsForSize.includes(selectedColor) && (
                  <p className="text-xs text-muted-foreground mt-2">Color not available with selected size</p>
                )}
              </div>
            )}

            {/* Quantity Selector */}
            <div className="space-y-3 p-4 bg-accent/5 rounded-lg border border-border">
              <label className="text-sm font-semibold block">Quantity</label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  data-testid="button-decrease-quantity"
                  type="button"
                  disabled={!canAddToCart}
                >
                  −
                </Button>
                <span className="text-lg font-bold w-12 text-center" data-testid="text-quantity">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  data-testid="button-increase-quantity"
                  type="button"
                  disabled={!canAddToCart}
                >
                  +
                </Button>
                <span className="text-sm text-muted-foreground ml-2">
                  ({quantity * displayPrice > 0 ? `$${(quantity * displayPrice).toFixed(2)} total` : ''})
                </span>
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
                type="button"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {isOutOfStock ? 'Out of Stock' : hasInvalidCombination ? 'Combination Not Available' : canAddToCart ? 'Add to Cart' : 'Select Options'}
              </Button>
              
              <div className="flex gap-3">
                <Button variant="outline" size="lg" className="flex-1" data-testid="button-wishlist" type="button">
                  <Heart className="w-5 h-5 mr-2" />
                  Wishlist
                </Button>
                <Button variant="outline" size="lg" className="flex-1" data-testid="button-share" type="button">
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
                        <p>Stock: {selectedVariant.inStock ? 'In Stock' : 'Out of Stock'}</p>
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
