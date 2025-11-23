# MODE ÉLARGIE E-Commerce Platform

## Project Overview
A luxury fashion e-commerce platform for MODE ÉLARGIE, featuring seamless integration with Print-on-Demand providers (Printify, Printful, ShineOn), multiple payment options optimized by geography, and a premium user experience optimized for the Nigerian market.

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui components
- **Backend**: Express.js, Node.js
- **Integrations**: 
  - POD Providers: Printify (shop ID: 12172669), Printful, ShineOn
  - Email: SendGrid (Replit connector)
  - Payments: Paystack (Nigeria), Flutterwave (International), Apple Pay, Google Pay
  - Currency: ExchangeRate-API for live conversion

## Architecture
- **Schema-first design**: Unified product data model across all POD providers
- **localStorage cart**: Client-side cart persistence
- **API aggregation**: Combined `/api/products` endpoint merges all POD catalogs
- **Multi-currency support**: Real-time conversion (USD, NGN, EUR, GBP)
- **Geo-location payment defaults**: Automatic Paystack for Nigeria, Flutterwave for international

## Environment Variables Required

### POD Provider API Keys
```
PRINTIFY_API_KEY=your_printify_api_key
PRINTFUL_API_KEY=your_printful_api_key
SHINEON_API_KEY=your_shineon_api_key
SHOP_ID=12172669
```

### Payment Configuration
```
PAYSTACK_SECRET_KEY=your_paystack_secret_key
VITE_PAYSTACK_PUBLIC_KEY=your_paystack_public_key
FLW_SECRET_KEY=your_flutterwave_secret_key
VITE_FLW_PUBLIC_KEY=your_flutterwave_public_key
```

### Email (SendGrid via Replit Connector)
- Already configured through Replit connector
- Automatically manages API keys and from email

### Optional Payment Enhancements
```
VITE_GOOGLE_PAY_MERCHANT_ID=your_merchant_id
VITE_GATEWAY_MERCHANT_ID=your_gateway_merchant_id
```

## Payment Integration Status

### ✅ Paystack (Primary - Nigerian Market)
- Fully implemented with transaction verification
- Default payment method for Nigerian shoppers (detected via geolocation)
- Uses environment variables for keys
- Sends confirmation emails via SendGrid
- **Setup**: Add `PAYSTACK_SECRET_KEY` and `VITE_PAYSTACK_PUBLIC_KEY`

### ✅ Flutterwave (Primary - International)
- Fully implemented with transaction verification
- Default payment method for international shoppers
- Supports card, bank transfer, and USSD
- Smooth callback flow with error handling
- Sends confirmation emails via SendGrid
- **Setup**: Add `FLW_SECRET_KEY` and `VITE_FLW_PUBLIC_KEY`

### ⚠️ Google Pay (Secondary)
- Script loaded from `pay.google.com`
- Ready-to-pay check implemented
- Token generation configured
- **Production setup needed**: Gateway configuration

### ⚠️ Apple Pay (Secondary)
- Availability detection working
- Payment flow scaffolded
- **Production setup needed**: Merchant certificate

## API Endpoints

### Products
- `GET /api/test` - Health check
- `GET /api/printify-products` - Printify catalog (Bearer auth)
- `GET /api/printful-products` - Printful catalog (Basic auth)
- `GET /api/shineon-products` - ShineOn catalog
- `GET /api/products` - Combined catalog from all providers

### Payments & Email
- `POST /api/subscribe` - SendGrid email subscription
- `POST /api/paystack/verify` - Paystack payment verification + confirmation email
- `GET /api/flutterwave/verify` - Flutterwave payment verification + confirmation email
- `GET /api/currency-rates` - Live exchange rates

## User Journey
1. **Browse**: Homepage hero + featured products grid organized by collections
2. **Shop**: Collections page with full catalog or Shop All Products
3. **Product Details**: Detailed product page with image gallery, variant selection (sizes, colors)
4. **Cart**: Add/remove items, quantity management (localStorage)
5. **Checkout**: 
   - Shipping form validation
   - Currency selection with live conversion
   - Location-based payment default (Paystack for Nigeria, Flutterwave for international)
   - Alternative payment methods available
6. **Confirmation**: Email sent via SendGrid

## Features Implemented

### Collections System ✅
- 6 distinct collections: Mode Collection, Y2K Retro Sweatpants, Croissant Collection, Cerceaux Sneakers, Jewelry Collection, Hoodies & Sweats
- Smart categorization based on product titles
- Collection showcase on homepage (4 featured items per collection)
- Dedicated collections page

### Product Management ✅
- Multi-image galleries with thumbnail navigation
- **Enhanced variant selection**:
  - Interactive color swatches with visual color indicators
  - Size selector with availability awareness
  - Real-time variant matching and smart filtering
  - Out-of-stock detection and handling
  - Invalid combination prevention
- Real-time price display based on selected variant
- Display of compare-at price with automatic discount percentage calculation
- Quantity selector with live total price calculation
- Variant availability validation
- Product detail page with accordion sections (Details, Shipping, Care)
- Full test coverage with descriptive data-testid attributes

### Payment System ✅
- **Geolocation detection**: Automatically sets Paystack as default for Nigeria, Flutterwave for international
- **Paystack**: Full integration with callback verification
- **Flutterwave**: Full integration with callback verification and HTML response
- **Secondary payment options**: Apple Pay, Google Pay available when device-supported
- **Multi-currency**: USD, NGN, EUR, GBP with live conversion rates

### Email Notifications ✅
- Order confirmation emails sent after successful payment
- Includes order details, total, and shipping address
- Professional HTML email template

### UI/UX Enhancements ✅
- **Hero section**: Animated gradient background with smooth entrance animations
- **Payment buttons**: Unique styling with icons - Paystack (CreditCard), Flutterwave (Zap)
- **Variant selection**: Improved visual UI with highlighted selections and size grid
- **Product cards**: Professional hover effects, wishlist integration
- **Performance**: Optimized image loading with lazy loading

## Design System
Following `design_guidelines.md`:
- **Colors**: Brand Black (0 0% 0%), Rich Purple (270 70% 55%), Luxe Gold (#FFD700)
- **Typography**: Playfair Display (headings), Inter (UI/body)
- **Spacing**: Consistent 4/8/16/24 units
- **Components**: shadcn/ui with luxury fashion aesthetic
- **Responsive**: Mobile-first, optimized for Nigerian market

## Known Limitations & Production Todos

1. **Payment Gateways**:
   - Apple Pay needs merchant validation backend
   - Google Pay needs gateway configuration
   - All need real merchant accounts

2. **POD Integration**:
   - Product data mapping may need adjustment based on actual API responses
   - No automated order fulfillment (would require POD provider webhooks)

3. **Persistence**:
   - Cart uses localStorage (consider backend for cross-device)
   - No user accounts (add if order history needed)
   - No database (currently stateless except cart)

## Development

### Running Locally
```bash
npm run dev
```
Server runs on port 5000 with Vite HMR.

### Testing Checklist
- [x] All POD providers return products (requires API keys)
- [x] Cart add/remove/quantity works
- [x] Currency conversion shows live rates
- [x] Paystack payment initiates (requires keys)
- [x] Flutterwave payment initiates (requires keys)
- [x] Email subscription sends welcome email
- [x] Order confirmation email after payment
- [x] Location-based payment defaults
- [x] Variant selection and validation
- [x] Product detail page styling
- [x] Homepage and collections navigation

## Performance Optimizations
- **Image lazy loading**: `loading="lazy"` on product images
- **API caching**: React Query with smart cache invalidation
- **Code splitting**: Collections and product categorization utilities
- **CSS optimization**: Tailwind with purging
- **Payment script loading**: Conditional loading only when needed

## Production Deployment

1. **Add all environment variables** in Replit Secrets
2. **Verify POD API keys** are active and have correct permissions
3. **Configure Paystack** with production keys
4. **Configure Flutterwave** with production keys
5. **Set up payment gateways** for Apple Pay / Google Pay (optional)
6. **Test email delivery** via SendGrid
7. **Monitor currency rates** API health
8. **Consider adding**:
   - Database for order persistence
   - User authentication for order history
   - Automated order fulfillment webhooks
   - Analytics and conversion tracking

## Collections Available
The platform features eight carefully curated collections:
1. **Adidas Collection** - Dedicated performance gear with exclusive black/white/red branding
2. **High Fashion Jerseys** - Premium football and basketball jerseys including iconic -ME- 1s
3. **The Mode Collection** - Signature tees, shirts, and core clothing items
4. **Y2K Retro Sweatpants** - Throwback comfort meets modern streetwear
5. **Croissant Collection** - Basketball shorts and athletic wear essentials
6. **Cerceaux Sneakers** - Premium footwear and sneaker selection
7. **Women & Jewelries** - Dresses, swimwear, and sparkling accessories
8. **Hoodies & Sweats** - Cozy essentials including hoodies and sweatshirts

## Adidas Collection (New)
- **Branding**: Dedicated collection with black background and white text styling
- **Automatic Routing**: Products mentioning "Adidas" in title are automatically categorized
- **UI Features**: 
  - Special Adidas icon (🏃) on collection cards
  - Dedicated hero section with black branding on Collections page
  - Featured on homepage as part of collection showcase
  - Smooth hover interactions with collection styling

## Recent Changes (Latest Update)
- ✅ **NEW**: Enhanced ProductDetailPage with interactive variant selectors
  - Color swatches with hex color mapping and visual indicators
  - Smart size/color availability filtering
  - Real-time price and discount display
  - Out-of-stock handling and visual feedback
  - Quantity selector with total price calculation
  - Advanced edge case handling
- ✅ **NEW**: High Fashion Jerseys collection for football and basketball jerseys + -ME- 1s
- ✅ **NEW**: Automatic product categorization for jersey detection
- ✅ **NEW**: Replaced running emoji with professional Adidas logo (SiAdidas icon)
- ✅ **NEW**: Dedicated Adidas Collection with exclusive black/white/red branding
- ✅ Fixed DOM nesting issues in ProductCard (nested button fix)
- ✅ Fixed nested paragraph tags in CheckoutPage
- ✅ Updated schema to include all new collection types
- ✅ Geolocation-based payment defaults (Paystack/Flutterwave)
- ✅ Flutterwave integration with smooth callback flow
- ✅ Product variant selection with exact matching
- ✅ Professional hero section with animations
- ✅ Collections system with automatic product routing

## Code Quality
- TypeScript for type safety throughout
- Zod validation for all API requests and payments
- Error handling and user feedback for all edge cases
- Accessible component design with proper ARIA attributes
- SEO-optimized meta tags on all pages
- Clean, maintainable code structure
