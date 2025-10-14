# MODE ÉLARGIE Fashion E-Commerce Design Guidelines

## Design Approach: Luxury Fashion E-Commerce
**Reference Inspiration:** High-end fashion sites (NET-A-PORTER, SSENSE) with bold, modern aesthetics suitable for a Nigerian fashion brand. The design balances luxury with accessibility, creating an aspirational yet approachable shopping experience.

## Core Design Principles
- **Bold Minimalism:** Clean layouts that let products shine with strategic use of dramatic color
- **Luxe Accessibility:** Premium feel without intimidation, welcoming to all shoppers
- **Visual Hierarchy:** Clear product focus with supporting brand storytelling

## Color Palette

### Primary Colors
- **Fashion Purple:** 270 70% 55% (Vibrant purple - primary brand color, inspired by FashionNova)
- **Deep Purple:** 270 60% 35% (Darker purple for hover states and depth)
- **Brand Black:** 0 0% 0% (Deep black for text and contrast)
- **Accent Gold:** 45 100% 50% (#FFD700 - Strategic highlights, badges, sale indicators)

### Supporting Colors
- **Background:** 0 0% 98% (Off-white for light mode), 240 8% 12% (Dark charcoal for dark mode)
- **Text Primary:** 0 0% 10% (Nearly black), 0 0% 95% (Light text for dark mode)
- **Text Secondary:** 0 0% 45% (Medium gray for descriptions)
- **Success:** 142 71% 45% (For order confirmations)
- **Error:** 0 84% 60% (For validation states)

**Usage Strategy:**
- Purple is the PRIMARY brand color - use generously for CTAs, headers, accents, and interactive elements
- Black for typography, borders, and secondary elements
- Gold sparingly for badges, sale highlights, or premium indicators
- Create vibrant, fashion-forward aesthetic with purple dominating the color palette

## Typography

### Font Families
- **Primary (Display/Headings):** 'Playfair Display' or 'Cormorant Garamond' via Google Fonts (Elegant serif for brand name, hero headlines)
- **Secondary (UI/Body):** 'Inter' or 'DM Sans' via Google Fonts (Clean sans-serif for UI elements, product descriptions, navigation)

### Type Scale
- **Hero Headline:** text-6xl font-bold (Desktop), text-4xl (Mobile)
- **Section Headers:** text-4xl font-semibold (Desktop), text-3xl (Mobile)
- **Product Titles:** text-xl font-medium
- **Body Text:** text-base leading-relaxed
- **Small Text/Labels:** text-sm
- **Micro Copy:** text-xs (for disclaimers, currency)

### Typography Usage
- Display font for: Logo, hero headlines, section titles
- Sans-serif for: Navigation, buttons, product descriptions, forms, UI elements

## Layout System

### Spacing Primitives
**Core Units:** Tailwind units of 4, 6, 8, 12, 16, 20, 24 (focus on 4, 8, 16, 24 for consistency)
- Component padding: p-4 to p-8
- Section spacing: py-16 to py-24 (Desktop), py-12 to py-16 (Mobile)
- Card gaps: gap-6 to gap-8
- Element margins: mb-4, mb-8, mb-12

### Grid System
- **Container:** max-w-7xl mx-auto px-4 to px-8
- **Product Grids:** grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6
- **Featured Products:** grid-cols-1 md:grid-cols-2 gap-8 (larger cards)
- **Content Width:** max-w-prose for text-heavy sections

## Component Library

### Navigation
- Sticky header with logo (left), main nav (center), cart/account icons (right)
- Mobile: Hamburger menu with slide-in drawer
- Background: backdrop-blur-md bg-white/90 border-b border-gray-200
- Height: h-16 to h-20

### Hero Section
- **Height:** min-h-[85vh] with centered content
- **Background:** Large fashion lifestyle image with dark overlay (bg-black/40)
- **Content:** Centered logo/brand name (display font), tagline, primary CTA
- **CTA Button:** Purple background with gold border on hover, backdrop-blur for overlay effect

### Product Cards
- **Image:** aspect-square with object-cover, hover: scale-105 transition
- **Content:** Product title (medium weight), price (bold, larger), quick add button
- **Badge:** Gold "New" or "Sale" badge positioned top-right
- **Border:** border border-gray-200 rounded-lg, hover: shadow-lg

### Buttons
- **Primary (Purple):** bg-purple-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-800
- **Secondary (Outlined):** border-2 border-black text-black px-6 py-3 rounded-lg font-medium hover:bg-black hover:text-white
- **Cart/Checkout (Accent):** bg-black text-white px-8 py-4 rounded-lg font-semibold
- **On Images:** backdrop-blur-md bg-white/20 border-2 border-white text-white (no hover interactions needed)

### Forms (Checkout)
- Input fields: border border-gray-300 rounded-lg px-4 py-3 focus:border-purple-600 focus:ring-2 focus:ring-purple-200
- Labels: text-sm font-medium mb-2 text-gray-700
- Grouping: Space shipping fields with gap-4, full address on separate row

### Cart
- Floating cart icon with badge count (gold background for count)
- Side drawer or dedicated page with product thumbnails, quantity controls
- Sticky checkout button at bottom

### Modal (Email Subscribe)
- Centered modal: max-w-md with backdrop-blur background
- Close button: top-right, subtle hover state
- Content: Headline, description, email input, submit button
- Trigger: On page load after 3-5 seconds or on scroll to 50%

### Payment Section
- Display payment options horizontally on desktop: Paystack, Apple Pay, Google Pay
- Each option as card: border rounded-lg p-4 hover:border-purple-600
- Stack vertically on mobile
- Currency converter: Dropdown positioned above payment options

## Images

### Hero Section Image
**Description:** High-quality lifestyle fashion photography featuring diverse Nigerian models showcasing MODE ÉLARGIE pieces in an urban or elegant setting. Image should convey modern luxury with cultural authenticity.
**Placement:** Full-width background image spanning 85vh with dark overlay
**Treatment:** Subtle parallax scroll effect, optimized for mobile (portrait crop)

### Product Images
**Source:** Fetched from POD providers (Printify, Printful, ShineOn)
**Display:** Square aspect ratio (1:1), white/neutral backgrounds preferred
**Treatment:** Consistent sizing across grid, lazy loading for performance

### Additional Imagery
- Category banners: Lifestyle shots for collections/categories (if applicable)
- About/Brand section: Behind-the-scenes or brand story imagery
- No generic stock photos - maintain authentic fashion aesthetic

## Responsive Behavior
- **Mobile First:** Base styles for mobile, scale up with md:, lg:, xl: breakpoints
- **Navigation:** Collapse to hamburger below md: breakpoint
- **Product Grid:** 1 column mobile, 2 tablet, 3-4 desktop
- **Hero:** Reduce text size, adjust image positioning for mobile viewports
- **Checkout:** Stack payment options and form fields on mobile

## Accessibility & Dark Mode
- Maintain WCAG AA contrast ratios (4.5:1 for text)
- Dark mode: Implement across all components including forms
- Dark mode colors: Use background dark charcoal (240 8% 12%), lighter purple (270 50% 60%) for better contrast
- Focus states: visible ring-2 ring-purple-500 for keyboard navigation

## Animation Strategy
**Use Sparingly:**
- Product card hover: subtle scale and shadow transition (duration-200)
- Hero CTA: gentle pulse or glow effect on load
- Cart icon: bounce animation when item added
- Modal: fade-in with slide-up (duration-300)
- Avoid: Excessive parallax, auto-playing carousels, distracting scroll animations

## Nigerian Market Considerations
- Highlight Naira (₦) prominently with USD converter easily accessible
- Fast-loading images crucial for varying internet speeds
- Mobile-optimized (majority of traffic likely mobile)
- Paystack as primary payment (familiar to Nigerian users)
- Include local shipping information clearly

This design creates a premium, modern fashion e-commerce experience that respects MODE ÉLARGIE's luxury positioning while remaining accessible and conversion-optimized for the Nigerian market.