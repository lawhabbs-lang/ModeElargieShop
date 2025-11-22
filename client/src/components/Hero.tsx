import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center bg-gradient-to-br from-purple-800 via-purple-900/90 to-violet-950 overflow-hidden">
      {/* Maxed violet aura overlays - intense layered glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(147,51,234,0.3)_0%,rgba(139,92,246,0.2)_30%,transparent_60%),radial-gradient(circle_at_80%_20%,rgba(139,92,246,0.3)_0%,rgba(147,51,234,0.2)_30%,transparent_60%),radial-gradient(circle_at_50%_50%,rgba(147,51,234,0.1)_0%,transparent_70%)] animate-pulse-slow" />
      <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_30%,rgba(255,255,255,0.03)_50%,transparent_70%)] animate-glitch" />

      {/* Animated background pattern - violet-tinted */}
      <div className="absolute inset-0 opacity-15">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0icmdiYSgxNDcsNTEsMjM0LDAuNSkiIHN0cm9rZS13aWR0aD0iMiIvPjwvZz48L3N2Zz4=')] animate-pulse-slow" />
      </div>

      {/* Black Sale Badge - Caps, responsive */}
      <div className="absolute top-4 left-1/2 md:top-8 -translate-x-1/2 z-20 w-full max-w-sm px-4 text-center">
        <div className="inline-flex items-center px-4 py-2 md:px-8 md:py-3 bg-gray-800/95 backdrop-blur-sm border border-gray-600/60 rounded-full animate-pulse-slow hover:animate-none group text-sm md:text-base shadow-lg shadow-black/20">
          <span className="font-bold text-white tracking-wider uppercase mr-1 md:mr-2">75% YEAR SALE</span>
          <span className="font-medium text-gray-300 uppercase tracking-wide">OFF EVERYTHING!</span>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-gray-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      {/* Content - Title skewed, buttons aligned straight */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center pt-16 md:pt-0">
        <h1 
          className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700 [transform:rotate(-1deg)] md:[transform:rotate(-2deg)] skew-x-[-3deg] hover:skew-x-0 transition-transform [text-shadow:0_0_30px_rgba(147,51,234,0.8),0_0_40px_rgba(139,92,246,0.6)]"
          data-testid="heading-hero"
        >
          MODE ÉLARGIE
        </h1>

        <p 
          className="text-base md:text-xl text-white/95 mb-10 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 italic [transform:rotate(1deg)] opacity-90 [text-shadow:0_0_20px_rgba(139,92,246,0.5),0_0_30px_rgba(147,51,234,0.4)]"
          data-testid="text-hero-tagline"
        >
          Traverse Your Style. Premium Fashion That Speaks Your Language.
        </p>

        {/* Aligned button stack - Straight like original */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200 relative">
          <Link href="/collections">
            <Button 
              size="lg"
              className="px-10 py-6 text-lg bg-white text-primary hover:bg-white/90 shadow-xl hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] backdrop-blur-sm"
              data-testid="button-shop-now"
            >
              Shop Collections
            </Button>
          </Link>

          <Link href="/products">
            <Button 
              variant="outline"
              size="lg"
              className="px-10 py-6 text-lg backdrop-blur-md bg-white/15 border-2 border-white/60 text-white hover:bg-white hover:text-primary transition-all shadow-xl hover:shadow-[0_0_25px_rgba(139,92,246,0.4)]"
              data-testid="button-view-all"
            >
              View All Products
            </Button>
          </Link>
        </div>
      </div>

      {/* Decorative elements - Bigger, brighter violet orbs */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-60" />
      <div className="absolute top-1/4 left-5 w-32 h-32 bg-violet-500/20 rounded-full blur-2xl animate-float" />
      <div className="absolute bottom-1/4 right-5 w-40 h-40 bg-purple-600/25 rounded-full blur-3xl animate-float-delayed" />
      {/* Vignette for depth */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-black/20 via-transparent to-black/20" />
    </section>
  );
}