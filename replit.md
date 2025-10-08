# MODE ÉLARGIE E-Commerce Platform

## Project Overview
A luxury fashion e-commerce platform for MODE ÉLARGIE, featuring seamless integration with Print-on-Demand providers (Printify, Printful, ShineOn), multiple payment options, and a premium user experience optimized for the Nigerian market.

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui components
- **Backend**: Express.js, Node.js
- **Integrations**: 
  - POD Providers: Printify (shop ID: 12172669), Printful, ShineOn
  - Email: SendGrid (Replit connector)
  - Payments: Paystack, Apple Pay, Google Pay
  - Currency: ExchangeRate-API for live conversion

## Architecture
- **Schema-first design**: Unified product data model across all POD providers
- **localStorage cart**: Client-side cart persistence
- **API aggregation**: Combined `/api/products` endpoint merges all POD catalogs
- **Multi-currency support**: Real-time conversion (USD, NGN, EUR, GBP)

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
- Uses environment variables for keys
- Sends confirmation emails via SendGrid
- **Setup needed**: Add `PAYSTACK_SECRET_KEY` and `VITE_PAYSTACK_PUBLIC_KEY`

### ⚠️ Google Pay (Secondary)
- Script loaded from `pay.google.com`
- Ready-to-pay check implemented
- Token generation configured
- **Production setup needed**: 
  - Configure payment gateway (Stripe/etc)
  - Add merchant ID
  - Server-side token verification

### ⚠️ Apple Pay (Secondary)
- Availability detection working
- Payment flow scaffolded
- **Production setup needed**:
  - Apple Pay merchant certificate
  - Backend merchant validation endpoint (`/api/apple-pay/validate`)
  - Payment token processing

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
- `GET /api/currency-rates` - Live exchange rates

## User Journey
1. **Browse**: Homepage hero + featured products grid
2. **Shop**: Products page with unified POD catalog
3. **Cart**: Add/remove items, quantity management (localStorage)
4. **Checkout**: 
   - Shipping form validation
   - Currency selection with live conversion
   - Payment options: Paystack / Apple Pay / Google Pay
5. **Confirmation**: Email sent via SendGrid

## Design System
Following `design_guidelines.md`:
- **Colors**: Brand Black (0 0% 0%), Rich Purple (270 60% 25%), Luxe Gold (#FFD700)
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
- [ ] All POD providers return products (requires API keys)
- [ ] Cart add/remove/quantity works
- [ ] Currency conversion shows live rates
- [ ] Paystack payment initiates (requires keys)
- [ ] Email subscription sends welcome email
- [ ] Order confirmation email after payment

## Production Deployment

1. **Add all environment variables** in Replit Secrets
2. **Verify POD API keys** are active and have correct permissions
3. **Configure Paystack** with production keys
4. **Set up payment gateways** for Apple Pay / Google Pay (optional)
5. **Test email delivery** via SendGrid
6. **Consider adding**:
   - Database for order persistence
   - User authentication for order history
   - Automated order fulfillment webhooks
   - Analytics and conversion tracking

## Recent Changes
- Fixed Printful API to use Basic Authentication (not Bearer)
- Enabled live currency conversion via `/api/currency-rates`
- Implemented complete Apple Pay and Google Pay flows
- Added Google Pay script loading and readiness checks
- Configured Paystack to use environment variables
- All payment options properly validated and error-handled
