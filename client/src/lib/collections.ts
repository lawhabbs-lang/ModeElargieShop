import { Collection, Product } from "@shared/schema";

export interface CollectionWithBranding extends Collection {
  color?: string;
  bgColor?: string;
  textColor?: string;
  logo?: string;
}

export const collections: CollectionWithBranding[] = [
  {
    id: 'adidas-collection',
    name: 'Adidas',
    description: 'Performance meets style with iconic Adidas gear',
  },
  {
    id: 'high-fashion-jerseys',
    name: 'High Fashion Jerseys',
    description: 'Premium football and basketball jerseys including iconic -ME- 1s',
  },
  {
    id: 'the-mode-collection',
    name: 'The Mode Collection',
    description: 'Signature clothes, tees, and shirts that define your style',
  },
  {
    id: 'y2k-retro-sweatpants',
    name: 'Y2K Retro Sweatpants',
    description: 'Throwback comfort meets modern streetwear',
  },
  {
    id: 'croissant-collection',
    name: 'Crossaint Collection',
    description: 'Basketball shorts and athletic wear essentials',
  },
  {
    id: 'shoe-collection',
    name: 'Cerceaux Sneakers',
    description: 'Step up your sneaker game with premium footwear',
  },
  {
    id: 'jewelry-collection',
    name: 'Women & Jewelries',
    description: 'Traverse your feminine style with dresses, swimwear, and sparkling accessories',
  },
  {
    id: 'hoodies-sweats',
    name: 'Hoodies & Sweats',
    description: 'Cozy essentials including hoodies, sweatshirts, and sweatpants',
  },
  {
    id: 'luxury-watch-brand',
    name: 'LUXURY WATCH BRAND',
    description: 'Premium luxury wristwatches and timepieces',
  },
];

// Categorize products by title keywords
export function categorizeProduct(product: Product): Product {
  const title = product.title.toLowerCase();

  // High Fashion Jerseys Collection (highest priority - before Adidas)
  if (title.includes('jersey') || title.includes('football jersey') || 
      title.includes('basketball jersey') || title.includes('-me- 1') ||
      title.includes('-me-1') || title.includes('me 1s')) {
    return { ...product, collection: 'high-fashion-jerseys' };
  }

  // Adidas Collection
  if (title.includes('adidas') || title.includes('adidas originals') || 
      title.includes('adidas boost') || title.includes('adidas ultraboost')) {
    return { ...product, collection: 'adidas-collection' };
  }

  // Overrides: Move specific products to new categories (won't affect others)
  const overrides: Record<string, string> = {
    // From Mode Collection to Women and Jewelries
    'mode robe': 'jewelry-collection',
    'recycled high-waisted bikini': 'jewelry-collection',
    'bodycon dress': 'jewelry-collection',
    'collier ovale': 'jewelry-collection',
    // GE3K hoodie from Mode to Hoodies & Sweats
    'ge3k': 'hoodies-sweats',
    // Spectra hoodie from Mode to Hoodies & Sweats
    'spectra': 'hoodies-sweats',
    // Retro CHAOSKEENG from Hoodies to Y2K Retro
    'retro chaoskeeng sweatpants': 'y2k-retro-sweatpants',
    // Women's Recycled Athletic Shorts from Croissant to Women and Jewelries
    'women\'s recycled athletic shorts': 'jewelry-collection',
    // ShineOn watches to Luxury Watch Brand collection
    'boxed w/ led luxury openwork watch': 'luxury-watch-brand',
    'black chronograph watch w/ mahogany luxury box': 'luxury-watch-brand',
  };

  // Apply override if title matches a key (exact substring)
  for (const [key, newCollection] of Object.entries(overrides)) {
    if (title.includes(key)) {
      return { ...product, collection: newCollection as typeof collectionTypes[number] };
    }
  }

  // Y2K Retro Sweatpants collection
  if (title.includes('y2k') && (title.includes('sweatpant') || title.includes('jogger'))) {
    return { ...product, collection: 'y2k-retro-sweatpants' };
  }

  // Women's Athletic Shorts to Women & Jewelries (check before Croissant)
  if (title.includes('women') && (title.includes('short') && (title.includes('sport') || title.includes('athletic')))) {
    return { ...product, collection: 'jewelry-collection' };
  }

  // Crossaint Collection (basketball shorts, athletic shorts - but NOT women's)
  if (title.includes('crossaint') || title.includes('basketball short') || 
      (title.includes('short') && (title.includes('sport') || title.includes('athletic')))) {
    return { ...product, collection: 'croissant-collection' };
  }

  // Shoe Collection (sneakers, shoes)
  if (title.includes('cerceaux') || title.includes('sneaker') || 
      title.includes('shoe') || title.includes('footwear')) {
    return { ...product, collection: 'shoe-collection' };
  }

  // Jewelry Collection
  if (title.includes('necklace') || title.includes('watch') || 
      title.includes('bracelet') || title.includes('jewelry')) {
    return { ...product, collection: 'jewelry-collection' as typeof collectionTypes[number] };
  }

  // Hoodies & Sweats (includes Mode Pigment Dyed Sweatpants)
  if (title.includes('hoodie') || title.includes('sweatshirt') || 
      (title.includes('sweatpant') && !title.includes('y2k')) ||
      title.includes('mode pigment')) {
    return { ...product, collection: 'hoodies-sweats' as typeof collectionTypes[number] };
  }

  // The Mode Collection (default for tees, shirts, general clothing)
  if (title.includes('tee') || title.includes('shirt') || 
      title.includes('top') || title.includes('cloth')) {
    return { ...product, collection: 'the-mode-collection' as typeof collectionTypes[number] };
  }

  // Default to The Mode Collection for uncategorized items
  return { ...product, collection: 'the-mode-collection' as typeof collectionTypes[number] };
}

export function getCollectionById(id: string) {
  return collections.find(c => c.id === id);
}

export function getProductsByCollection(products: Product[], collectionId: string) {
  return products.filter(p => p.collection === collectionId);
}

export function getFeaturedProducts(products: Product[], limit = 4) {
  // Mark some products as featured based on criteria
  const categorized = products.map(categorizeProduct);

  // Get one featured product from each collection
  const featured: Product[] = [];
  collections.forEach(collection => {
    const collectionProducts = getProductsByCollection(categorized, collection.id);
    if (collectionProducts.length > 0) {
      featured.push({ ...collectionProducts[0], isFeatured: true });
    }
  });

  return featured.slice(0, limit);
}
