import { Mail } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setSubscribed(true);
        setEmail('');
        setTimeout(() => setSubscribed(false), 3000);
      }
    } catch (error) {
      console.error('Subscription error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="bg-black text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {/* Newsletter Section */}
          <div className="flex flex-col">
            <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Newsletter</h3>
            <p className="text-gray-300 text-sm leading-relaxed mb-6">
              Sign up to our newsletter to receive exclusive offers.
            </p>
            
            <form onSubmit={handleSubscribe} className="space-y-3">
              <Input
                type="email"
                placeholder="E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:bg-white/15 focus:border-white/40"
                data-testid="input-newsletter-email"
              />
              <Button
                type="submit"
                disabled={isLoading || !email}
                className="w-full bg-white text-black hover:bg-white/90 font-bold uppercase text-sm tracking-wider"
                data-testid="button-newsletter-subscribe"
              >
                {isLoading ? 'Subscribing...' : subscribed ? 'Subscribed!' : 'Subscribe'}
              </Button>
            </form>

            {subscribed && (
              <p className="text-green-400 text-xs mt-2 font-medium">
                Thank you for subscribing!
              </p>
            )}
          </div>

          {/* Info Section */}
          <div className="flex flex-col">
            <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Info</h3>
            
            <ul className="space-y-2 mb-8">
              <li>
                <a href="/products" className="text-gray-300 hover:text-white transition-colors text-sm">
                  Search
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors text-sm">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors text-sm">
                  Shipping / Return Policy
                </a>
              </li>
            </ul>

            {/* Shipping/Return Policy Text */}
            <div className="text-xs text-gray-400 leading-relaxed">
              <p className="font-bold text-white mb-3">SHIPPING/RETURN POLICY</p>
              
              <p className="font-semibold mb-2">RETURN POLICY</p>
              <p className="mb-4">
                Due to items being made to order there are no returns or exchanges at this time, all sales are final.
              </p>

              <p className="font-semibold mb-2">SHIPPING AND HANDLING</p>
              <p>
                Items are made-to-order and can take around 1-3 weeks to be prepared. We use Printful and Printify for production. Due to high demand, available materials, and limited man power, you may experience longer wait times.
              </p>
            </div>
          </div>

          {/* Branding Section */}
          <div className="flex flex-col justify-between">
            <div>
              <h2 className="text-3xl font-bold uppercase tracking-widest mb-4">MODE ÉLARGIE</h2>
              <p className="text-gray-300 text-sm leading-relaxed">
                Luxury fashion for the modern world. Curated collections with premium quality and exceptional design.
              </p>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Mail className="w-4 h-4" />
              <span>Contact us via newsletter</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-xs">
            &copy; {new Date().getFullYear()} MODE ÉLARGIE. All rights reserved.
          </p>
          <p className="text-gray-400 text-xs">
            Crafted with care for fashion enthusiasts worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
}
