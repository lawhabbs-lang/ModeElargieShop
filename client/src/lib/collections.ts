import { Collection, Product } from "@shared/schema";

export const collections: Collection[] = [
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
    name: 'Croissant Collection',
    description: 'Basketball shorts and athletic wear essentials',
  },
  {
    id: 'shoe-collection',
    name: 'Cerceaux Sneakers',
    description: 'Step up your sneaker game with premium footwear',
  },
  {
    id: 'jewelry-collection',
    name: 'Jewelry & Accessories',
    description: 'Elevate your look with necklaces and wristwatches',
  },
  {
    id: 'hoodies-sweats',
    name: 'Hoodies & Sweats',
    description: 'Cozy essentials including hoodies, sweatshirts, and sweatpants',
  },
];

// Categorize products by title keywords
export function categorizeProduct(product: Product): Product {
  const title = product.title.toLowerCase();
  
  // Y2K Retro Sweatpants collection
  if (title.includes('y2k') && (title.includes('sweatpant') || title.includes('jogger'))) {
    return { ...product, collection: 'y2k-retro-sweatpants' };
  }
  
  // Croissant Collection (basketball shorts, athletic shorts)
  if (title.includes('croissant') || title.includes('basketball short') || 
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
    return { ...product, collection: 'jewelry-collection' };
  }
  
  // Hoodies & Sweats (includes Mode Pigment Dyed Sweatpants)
  if (title.includes('hoodie') || title.includes('sweatshirt') || 
      (title.includes('sweatpant') && !title.includes('y2k')) ||
      title.includes('mode pigment')) {
    return { ...product, collection: 'hoodies-sweats' };
  }
  
  // The Mode Collection (default for tees, shirts, general clothing)
  if (title.includes('tee') || title.includes('shirt') || 
      title.includes('top') || title.includes('cloth')) {
    return { ...product, collection: 'the-mode-collection' };
  }
  
  // Default to The Mode Collection for uncategorized items
  return { ...product, collection: 'the-mode-collection' };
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
