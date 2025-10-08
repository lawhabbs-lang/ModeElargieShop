import Hero from "./Hero";
import ProductGrid from "./ProductGrid";
import EmailSubscribeModal from "./EmailSubscribeModal";

export default function Homepage() {
  return (
    <div className="min-h-screen">
      <Hero />
      
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-4" data-testid="heading-featured">
            Featured Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore our curated selection of premium fashion pieces from top designers
          </p>
        </div>

        <ProductGrid />
      </section>

      <EmailSubscribeModal />
    </div>
  );
}
