import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center bg-gradient-to-br from-black via-purple-950 to-black">
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-black/40" />
      
      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        <h1 
          className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6"
          data-testid="heading-hero"
        >
          MODE ÉLARGIE
        </h1>
        
        <p 
          className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto"
          data-testid="text-hero-tagline"
        >
          Discover exclusive fashion pieces that blend luxury with cultural authenticity. 
          Premium quality, worldwide delivery.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/products">
            <Button 
              variant="default"
              size="lg"
              className="px-8"
              data-testid="button-shop-now"
            >
              Shop Now
            </Button>
          </Link>
          
          <Button 
            variant="outline"
            size="lg"
            className="px-8 backdrop-blur-md bg-white/10 border-2 border-white text-white hover:bg-white hover:text-black"
            data-testid="button-view-collection"
          >
            <Link href="/products">View Collection</Link>
          </Button>
        </div>
      </div>

      {/* Gold accent element */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#FFD700] to-transparent" />
    </section>
  );
}
