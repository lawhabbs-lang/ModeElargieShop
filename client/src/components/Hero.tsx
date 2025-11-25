import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden">
      {/* Sophisticated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-purple-950/20 to-black" />
      
      {/* Luxury Animated Light Effects */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Top-left purple glow */}
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-purple-600/30 rounded-full blur-3xl animate-pulse opacity-40" />
        
        {/* Bottom-right purple accent */}
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-purple-700/20 rounded-full blur-3xl animate-pulse opacity-30 animation-delay-2000" />
        
        {/* Center subtle light */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-b from-purple-500/10 via-transparent to-transparent opacity-40" />
      </div>

      {/* Refined Grid Pattern */}
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20 md:py-0 h-full flex flex-col items-center justify-center">
        
        {/* Premium Badge */}
        <div className="mb-8 md:mb-12 opacity-0 animate-in fade-in duration-1000">
          <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-md hover:bg-white/10 transition-colors duration-300">
            <span className="text-xs md:text-sm font-light text-white/80 uppercase tracking-widest">Luxury Fashion Reimagined</span>
            <div className="w-1 h-1 rounded-full bg-purple-400" />
          </div>
        </div>

        {/* Main Headline - Ultra Luxury */}
        <h1 
          className="font-serif text-5xl md:text-7xl lg:text-8xl font-black text-white mb-4 md:mb-8 max-w-5xl leading-none tracking-tight opacity-0 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100"
          data-testid="heading-hero"
        >
          MODE
          <span className="block bg-gradient-to-r from-purple-400 via-purple-300 to-purple-400 bg-clip-text text-transparent">ÉLARGIE</span>
        </h1>

        {/* Luxury Tagline */}
        <p 
          className="text-lg md:text-2xl text-white/70 max-w-3xl mx-auto mb-8 md:mb-16 font-light tracking-wide opacity-0 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200"
          data-testid="text-hero-tagline"
        >
          Luxury fashion that celebrates bold individuality. Discover curated collections designed for those who refuse to follow.
        </p>

        {/* CTA Buttons - Premium Styling */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16 md:mb-20 opacity-0 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <Link href="/collections">
            <Button 
              size="lg"
              className="px-8 md:px-12 py-5 md:py-7 text-base md:text-lg font-bold uppercase tracking-widest bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-700 hover:to-purple-600 transition-all duration-300 shadow-2xl hover:shadow-[0_20px_60px_rgba(147,51,234,0.4)] border border-purple-400/20"
              data-testid="button-shop-now"
            >
              Shop Collections
            </Button>
          </Link>

          <Link href="/products">
            <Button 
              variant="outline"
              size="lg"
              className="px-8 md:px-12 py-5 md:py-7 text-base md:text-lg font-bold uppercase tracking-widest border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 transition-all duration-300 backdrop-blur-sm bg-white/5"
              data-testid="button-view-all"
            >
              Explore All
            </Button>
          </Link>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0 animate-in fade-in duration-1000 delay-500">
          <div className="flex flex-col items-center gap-3 animate-bounce">
            <span className="text-xs font-light text-white/50 uppercase tracking-widest">Scroll to explore</span>
            <ChevronDown className="w-5 h-5 text-white/40" />
          </div>
        </div>
      </div>

      {/* Animated Grid Lines - Horizontal */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      
      {/* Top gradient fade */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black via-black/50 to-transparent pointer-events-none" />
      
      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none" />

      {/* Vignette Effect */}
      <div className="absolute inset-0 bg-radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.4) 100%) pointer-events-none" />
    </section>
  );
}
