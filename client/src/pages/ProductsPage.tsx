import ProductGrid from "@/components/ProductGrid";

export default function ProductsPage() {
  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 py-16 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4" data-testid="heading-products">
            Shop All Products
          </h1>
          <p className="text-muted-foreground text-lg">
            Browse our complete collection of premium fashion pieces
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <ProductGrid />
      </div>
    </div>
  );
}
