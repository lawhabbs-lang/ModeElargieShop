import { Mail } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CreditCard, Zap } from 'lucide-react';
import { SiApple, SiGoogle } from 'react-icons/si';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();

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

  const paymentMethods = [
    { name: 'Paystack', icon: CreditCard, color: '#00D084' },
    { name: 'Flutterwave', icon: Zap, color: '#F5A623' },
    { name: 'Apple Pay', icon: SiApple, color: '#000' },
    { name: 'Google Pay', icon: SiGoogle, color: '#4285F4' },
  ];

  return (
    <footer className="bg-gradient-to-b from-black via-gray-950 to-black text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
          {/* Newsletter Section */}
          <div className="flex flex-col">
            <h3 className="text-xl font-bold uppercase tracking-widest mb-2 bg-gradient-to-r from-purple-400 to-purple-300 bg-clip-text text-transparent">
              Newsletter
            </h3>
            <div className="w-12 h-1 bg-gradient-to-r from-purple-500 to-purple-400 mb-6" />
            
            <p className="text-gray-300 text-sm leading-relaxed mb-8 font-light">
              Subscribe to receive exclusive offers, early access to new collections, and fashion inspiration.
            </p>
            
            <form onSubmit={handleSubscribe} className="space-y-3 flex-1">
              <div className="relative">
                <Input
                  type="email"
                  placeholder="E-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:bg-white/10 focus:border-white/30 rounded-md"
                  data-testid="input-newsletter-email"
                />
              </div>
              <Button
                type="submit"
                disabled={isLoading || !email}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-700 hover:to-purple-600 font-bold uppercase text-xs tracking-widest rounded-md transition-all duration-300"
                data-testid="button-newsletter-subscribe"
              >
                {isLoading ? 'Subscribing...' : subscribed ? '✓ Subscribed' : 'Subscribe'}
              </Button>
            </form>

            {subscribed && (
              <p className="text-green-400 text-xs mt-3 font-semibold">
                Thank you! Check your inbox for a welcome offer.
              </p>
            )}
          </div>

          {/* Info & Policy Section */}
          <div className="flex flex-col">
            <h3 className="text-xl font-bold uppercase tracking-widest mb-2 bg-gradient-to-r from-purple-400 to-purple-300 bg-clip-text text-transparent">
              Information
            </h3>
            <div className="w-12 h-1 bg-gradient-to-r from-purple-500 to-purple-400 mb-6" />
            
            <ul className="space-y-3 flex-1">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/products')}
                  className="text-gray-300 hover:text-white transition-colors text-sm font-light hover:font-normal cursor-pointer"
                  data-testid="link-footer-search"
                >
                  Search Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="text-gray-300 hover:text-white transition-colors text-sm font-light hover:font-normal cursor-pointer"
                  data-testid="link-footer-terms"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/shipping-policy')}
                  className="text-gray-300 hover:text-white transition-colors text-sm font-light hover:font-normal cursor-pointer"
                  data-testid="link-footer-shipping"
                >
                  Shipping & Returns
                </button>
              </li>
            </ul>

            {/* Quick Policy Highlight */}
            <div className="mt-8 p-4 bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 rounded-lg">
              <p className="text-xs font-bold text-green-400 mb-2">30-DAY RETURN GUARANTEE</p>
              <p className="text-xs text-gray-300 leading-relaxed">
                Unsatisfied? Return items within 30 days for a full refund. No questions asked.
              </p>
            </div>
          </div>

          {/* Brand & Payment Section */}
          <div className="flex flex-col">
            {/* Brand */}
            <div className="mb-12">
              <h2 className="text-2xl font-black uppercase tracking-widest bg-gradient-to-r from-white via-purple-100 to-white bg-clip-text text-transparent mb-3">
                MODE ÉLARGIE
              </h2>
              <p className="text-gray-300 text-sm leading-relaxed font-light">
                Luxury fashion crafted on-demand. Premium quality. Limitless possibilities.
              </p>
            </div>

            {/* Payment Methods */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">We Accept</h3>
              <div className="space-y-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <div
                      key={method.name}
                      className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5 hover:border-white/10"
                      data-testid={`payment-method-${method.name.toLowerCase().replace(' ', '-')}`}
                    >
                      <Icon
                        className="w-5 h-5 flex-shrink-0"
                        style={{ color: method.color }}
                      />
                      <span className="text-sm font-medium">{method.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-16" />

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-6 text-xs text-gray-400">
          <div className="flex flex-col sm:flex-row gap-6 text-center sm:text-left">
            <p>
              &copy; {new Date().getFullYear()} MODE ÉLARGIE. All rights reserved.
            </p>
            <p className="hidden sm:block">•</p>
            <p>
              Made-to-order fashion via Printful & Printify
            </p>
          </div>
          <p className="text-center sm:text-right">
            Crafted with care for fashion lovers worldwide
          </p>
        </div>
      </div>
    </footer>
  );
}
