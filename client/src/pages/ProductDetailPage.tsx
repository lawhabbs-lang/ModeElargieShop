import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Product } from "@shared/schema";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Heart, Share2, ChevronLeft, ChevronRight, Truck, RotateCcw } from "lucide-react";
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

  const product = products?.find(p => p.id === id);

  // Extract unique sizes and colors from variants
  const sizes = product?.variants 
    ? Array.from(new Set(
        product.variants
          .map(v => v.size)
          .filter(Boolean)
      )).sort((a, b) => {
        // Sort sizes numerically if they're numbers, otherwise alphabetically
        const aNum = parseInt(a!);
        const bNum = parseInt(b!);
        if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
        return (a || '').localeCompare(b || '');
      })
    : [];

  const colors = product?.variants
    ? Array.from(new Set(
        product.variants
          .map(v => v.color)
          .filter(Boolean)
      ))
    : [];

  // Get the color option type (e.g., "Drawstring", "Button", "Clothes")
  const colorOptionType = product?.variants.find(v => v.color && v.colorOptionType)?.colorOptionType || 'Color';

  // Find matching variant
  const selectedVariant = product?.variants.find(v => {
    if (sizes.length === 0 && colors.length === 0) return true;
    const sizeMatches = sizes.length === 0 || !selectedSize || v.size === selectedSize;
    const colorMatches = colors.length === 0 || !selectedColor || v.color === selectedColor;
    return sizeMatches && colorMatches;
  });

  // Get images for the selected color
  const colorSpecificImages = selectedColor && product
    ? product.variants
        .filter(v => v.color === selectedColor && v.image)
        .map(v => v.image!)
    : [];

  // Use color-specific images if available, otherwise use product images
  const displayImages = colorSpecificImages.length > 0 ? colorSpecificImages : (product?.images || []);

  // Debug logging
  useEffect(() => {
    if (selectedColor && product) {
      console.log('Color selected:', selectedColor);
      console.log('Variants for this color:', product.variants.filter(v => v.color === selectedColor));
      console.log('Color-specific images:', colorSpecificImages);
      console.log('Display images:', displayImages);
    }
  }, [selectedColor, product]);

  // Reset image index when color changes
  useEffect(() => {
    setSelectedImageIndex(0);
  }, [selectedColor]);

  // Get available sizes for selected color
  const availableSizesForColor = selectedColor && sizes.length > 0
    ? sizes.filter(size => 
        product?.variants.some(v => v.size === size && v.color === selectedColor)
      )
    : sizes;

  // Get available colors for selected size
  const availableColorsForSize = selectedSize && colors.length > 0
    ? colors.filter(color => 
        product?.variants.some(v => v.color === color && v.size === selectedSize)
      )
    : colors;

  const handleAddToCart = () => {
    if (!product) return;

    // Validation
    if (sizes.length > 0 && !selectedSize) {
      toast({
        title: "Please select a size",
        description: "Size is required to add this item to cart",
        variant: "destructive",
      });
      return;
    }

    if (colors.length > 0 && !selectedColor) {
      toast({
        title: `Please select a ${colorOptionType.toLowerCase()}`,
        description: `${colorOptionType} is required to add this item to cart`,
        variant: "destructive",
      });
      return;
    }

    if (!selectedVariant) {
      toast({
        title: "Item not available",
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
      title: "Added to your bag!",
      description: `${quantity} × ${product.title}`,
    });

    window.dispatchEvent(new Event('cartUpdated'));
  };

  const nextImage = () => {
    setSelectedImageIndex((prev) => 
      prev === displayImages.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => 
      prev === 0 ? displayImages.length - 1 : prev - 1
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
          <Button onClick={() => setLocation("/products")} data-testid="button-back-products">
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Breadcrumb */}
      <div className="border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => setLocation("/products")}
            className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-back-breadcrumb"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Products
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* LEFT: Image Gallery - FashionNova Style */}
          <div className="space-y-4">
            {/* Main Image - Large and Prominent */}
            <div className="relative bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden aspect-square group">
              {displayImages.length > 0 ? (
                <>
                  <img
                    src={displayImages[selectedImageIndex]}
                    alt={`${product.title}${selectedColor ? ` - ${selectedColor}` : ''}`}
                    className="w-full h-full object-cover transition-opacity duration-300"
                    data-testid={`img-product-main-${selectedImageIndex}`}
                  />
                  {displayImages.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/95 dark:bg-black/95 hover:bg-white dark:hover:bg-black p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid="button-prev-image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/95 dark:bg-black/95 hover:bg-white dark:hover:bg-black p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid="button-next-image"
                      >
                        <ChevronRight className="w-5 h-5" />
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

            {/* Thumbnail Images - Grid Below */}
            {displayImages.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {displayImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImageIndex === idx 
                        ? 'border-black dark:border-white ring-2 ring-offset-2 ring-offset-white dark:ring-offset-black ring-black dark:ring-white' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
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

          {/* RIGHT: Product Info - FashionNova Style */}
          <div className="space-y-6">
            {/* Title and Price */}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-4 text-black dark:text-white" data-testid="text-product-title">
                {product.title}
              </h1>

              {/* Price Display */}
              <div className="flex items-baseline gap-3 mb-4">
                {selectedVariant ? (
                  <>
                    <p className="text-4xl font-bold text-black dark:text-white" data-testid="text-product-price">
                      ${selectedVariant.price.toFixed(2)}
                    </p>
                    {selectedVariant.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price && (
                      <p className="text-xl text-gray-500 line-through">
                        ${selectedVariant.compareAtPrice.toFixed(2)}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-3xl font-bold text-gray-500 dark:text-gray-400">
                    {product.price ? `$${product.price.toFixed(2)}` : 'Select options'}
                  </p>
                )}
              </div>

              {/* Rating/Featured Badge */}
              {product.isFeatured && (
                <Badge variant="secondary" className="bg-primary/10 text-primary mb-4">
                  Featured
                </Badge>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed" data-testid="text-product-description">
                {product.description}
              </p>
            )}

            {/* COLORS Section */}
            {colors.length > 0 && (
              <div className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-6">
                <div>
                  <label className="text-sm font-semibold text-black dark:text-white block mb-3">
                    {colorOptionType.toUpperCase()}: {selectedColor && <span className="font-normal text-gray-600 dark:text-gray-400">{selectedColor}</span>}
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {colors.map(color => {
                      const isAvailable = !selectedSize || availableColorsForSize.includes(color);
                      const isSelected = selectedColor === color;
                      const hasColorImage = product?.variants.some(v => v.color === color && v.image);

                      return (
                        <div key={color} className="relative">
                          <button
                            onClick={() => setSelectedColor(color!)}
                            disabled={!isAvailable}
                            className={`h-10 w-10 rounded-full border-2 transition-all ${
                              isSelected
                                ? 'border-black dark:border-white ring-2 ring-offset-2 ring-black dark:ring-white'
                                : !isAvailable
                                ? 'border-gray-200 dark:border-gray-700 opacity-30 cursor-not-allowed'
                                : 'border-gray-300 dark:border-gray-700 hover:border-black dark:hover:border-white'
                            }`}
                            style={{
                              backgroundColor: color ? (color.toLowerCase() === 'white' ? '#f5f5f5' : 
                                              color.toLowerCase() === 'black' ? '#1a1a1a' :
                                              color.toLowerCase() === 'red' ? '#dc2626' :
                                              color.toLowerCase() === 'blue' ? '#2563eb' :
                                              color.toLowerCase() === 'gray' ? '#6b7280' :
                                              color.toLowerCase().startsWith('#') ? color : undefined) : undefined,
                            }}
                            data-testid={`button-color-${color}`}
                            title={!isAvailable ? `Not available${selectedSize ? ' with selected size' : ''}` : hasColorImage ? `${color} - Color-specific image available!` : color}
                          />
                          {/* Indicator for color-specific images */}
                          {hasColorImage && (
                            <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${isSelected ? 'bg-black dark:bg-white' : 'bg-blue-500'} transition-colors`} title="Image updates when selected" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* SIZES Section */}
            {sizes.length > 0 && (
              <div className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-6">
                <div>
                  <label className="text-sm font-semibold text-black dark:text-white block mb-3">
                    SIZE: {selectedSize && <span className="font-normal text-gray-600 dark:text-gray-400">{selectedSize}</span>}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {sizes.map(size => {
                      const isAvailable = !selectedColor || availableSizesForColor.includes(size);
                      const isSelected = selectedSize === size;

                      return (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size!)}
                          disabled={!isAvailable}
                          className={`py-3 px-2 rounded-lg border-2 font-semibold text-center text-sm transition-all ${
                            isSelected
                              ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                              : !isAvailable
                              ? 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-900 text-gray-400 dark:text-gray-600 opacity-50 cursor-not-allowed'
                              : 'border-gray-300 dark:border-gray-700 text-black dark:text-white hover:border-black dark:hover:border-white'
                          }`}
                          data-testid={`button-size-${size}`}
                          title={!isAvailable ? `Not available${selectedColor ? ' with selected color' : ''}` : ''}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* QUANTITY Section */}
            <div className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-6">
              <label className="text-sm font-semibold text-black dark:text-white block">QUANTITY</label>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  data-testid="button-decrease-quantity"
                  className="rounded-lg"
                >
                  −
                </Button>
                <span className="text-lg font-semibold w-8 text-center text-black dark:text-white" data-testid="text-quantity">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  data-testid="button-increase-quantity"
                  className="rounded-lg"
                >
                  +
                </Button>
              </div>
            </div>

            {/* ACTION BUTTONS - Prominent Add to Cart */}
            <div className="space-y-3 pt-6">
              <Button
                size="lg"
                className="w-full bg-black hover:bg-gray-900 dark:bg-white dark:hover:bg-gray-200 dark:text-black text-white font-bold text-lg rounded-lg py-6"
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-6 h-6 mr-2" />
                ADD TO BAG
              </Button>

              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="rounded-lg border-2 border-gray-300 dark:border-gray-700"
                  data-testid="button-wishlist"
                >
                  <Heart className="w-5 h-5 mr-2" />
                  Save
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="rounded-lg border-2 border-gray-300 dark:border-gray-700"
                  data-testid="button-share"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Info Cards */}
            <div className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-6">
              <div className="flex gap-3 items-start">
                <Truck className="w-5 h-5 mt-1 text-gray-600 dark:text-gray-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-black dark:text-white">Free Shipping</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">On orders over $100</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <RotateCcw className="w-5 h-5 mt-1 text-gray-600 dark:text-gray-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-black dark:text-white">Easy Returns</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">30-day return policy</p>
                </div>
              </div>
            </div>

            {/* Product Details Accordion */}
            <Accordion type="single" collapsible className="border-t border-gray-200 dark:border-gray-800 pt-6">
              <AccordionItem value="details">
                <AccordionTrigger className="text-sm font-semibold text-black dark:text-white">
                  Details
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-400">
                  {product.description || 'No details available'}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="shipping">
                <AccordionTrigger className="text-sm font-semibold text-black dark:text-white">
                  Shipping & Returns
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-400">
                  Free shipping on orders over $100. Easy 30-day returns for all items.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="care">
                <AccordionTrigger className="text-sm font-semibold text-black dark:text-white">
                  Care Instructions
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 dark:text-gray-400">
                  Machine wash cold with like colors. Tumble dry low. Avoid bleach.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}
