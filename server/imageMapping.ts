// Manual image mapping for Printful products
// Maps product titles/IDs to custom image arrays
// Color-specific images: use format "Product Name-colorname" for color variants
// Example: "Zyr Hoodie-purple" maps to purple variant images
export const productImageMapping: Record<string, string[]> = {
  // ME-R1 Football Jersey - using uploaded mockup images
  'ME-R1 Football Jersey': [
    '/all-over-print-boxy-football-jersey-white-front-691f7aca0b347_1764181306453.png',
    '/all-over-print-boxy-football-jersey-white-back-691f7aca0b963_1764181306451.png',
  ],
  // WF Football Jersey - using uploaded mockup images
  'WF Football Jersey': [
    '/wf-white-front.png',
    '/wf-white-back.png',
    '/wf-white-both.png',
  ],
  // -ME- High Fashion Jersey - using uploaded mockup images
  '-ME- High Fashion Jersey': [
    '/me-hfj-front.png',
    '/me-hfj-back.png',
  ],
  // J1s-basketball jersey - man with hand in pocket and face cap as main image
  'J1s-basketball jersey': [
    '/j1s-first.png',
    '/j1s-woman-waist.png',
    '/j1s-back.png',
  ],
  // INKRIFT HOODIE 4F - using uploaded mockup images
  'INKRIFT HOODIE 4F': [
    '/inkrift-man.png',
    '/inkrift-woman.png',
    '/inkrift-couple.png',
  ],
  // INKRIFT HOODIE 3 (CAMO) - using uploaded mockup images
  'INKRIFT HOODIE 3 (CAMO)': [
    '/inkrift-camo-man.png',
    '/inkrift-camo-couple.png',
    '/inkrift-camo-hood.png',
  ],
  // Zyr Hoodie (ROMANTIC) - using uploaded mockup images
  'Zyr Hoodie (ROMANTIC)': [
    '/zyr-romantic-flat.png',
    '/zyr-romantic-man.png',
    '/zyr-romantic-couple.png',
    '/zyr-romantic-woman.png',
  ],
  // INKRIFT HOODIE 2 (CAMO) - using uploaded mockup images
  'INKRIFT HOODIE 2 (CAMO)': [
    '/inkrift2-camo-back.png',
    '/inkrift2-camo-man.png',
    '/inkrift2-camo-hood.png',
    '/inkrift2-camo-woman.png',
    '/inkrift2-camo-couple.png',
  ],
  // Zyr Hoodie (Purple/Stars) - using uploaded mockup images
  'Zyr Hoodie': [
    '/zyr-purple-back.png',
    '/zyr-purple-man.png',
    '/zyr-purple-woman.png',
    '/zyr-purple-couple.png',
    '/zyr-purple-hood.png',
  ],
  // SPECTRA HOODIE - Color-specific images (uploaded)
  // Multiple name variations to match different API responses
  'SPECTRA HOODIE-black': ['/spectra-hoodie-black.png'],
  'SPECTRA HOODIE-carolina blue': ['/spectra-hoodie-carolina-blue.png'],
  'SPECTRA HOODIE-navy': ['/spectra-hoodie-navy.png'],
  'SPECTRA HOODIE-white': ['/spectra-hoodie-white.png'],
  
  'Spectra Hoodie-black': ['/spectra-hoodie-black.png'],
  'Spectra Hoodie-carolina blue': ['/spectra-hoodie-carolina-blue.png'],
  'Spectra Hoodie-navy': ['/spectra-hoodie-navy.png'],
  'Spectra Hoodie-white': ['/spectra-hoodie-white.png'],
  
  'spectra hoodie-black': ['/spectra-hoodie-black.png'],
  'spectra hoodie-carolina blue': ['/spectra-hoodie-carolina-blue.png'],
  'spectra hoodie-navy': ['/spectra-hoodie-navy.png'],
  'spectra hoodie-white': ['/spectra-hoodie-white.png'],
  
  'spectra-hoodie-black': ['/spectra-hoodie-black.png'],
  'spectra-hoodie-carolina-blue': ['/spectra-hoodie-carolina-blue.png'],
  'spectra-hoodie-navy': ['/spectra-hoodie-navy.png'],
  'spectra-hoodie-white': ['/spectra-hoodie-white.png'],
  
  'The Mode Heavy Blend™ Zip Hoodie-black': ['/spectra-hoodie-black.png'],
  'The Mode Heavy Blend™ Zip Hoodie-carolina blue': ['/spectra-hoodie-carolina-blue.png'],
  'The Mode Heavy Blend™ Zip Hoodie-navy': ['/spectra-hoodie-navy.png'],
  'The Mode Heavy Blend™ Zip Hoodie-white': ['/spectra-hoodie-white.png'],
  
  'Mode Heavy Blend™ Zip Hoodie-black': ['/spectra-hoodie-black.png'],
  'Mode Heavy Blend™ Zip Hoodie-carolina blue': ['/spectra-hoodie-carolina-blue.png'],
  'Mode Heavy Blend™ Zip Hoodie-navy': ['/spectra-hoodie-navy.png'],
  'Mode Heavy Blend™ Zip Hoodie-white': ['/spectra-hoodie-white.png'],
  
  'Heavy Blend™ Zip Hoodie-black': ['/spectra-hoodie-black.png'],
  'Heavy Blend™ Zip Hoodie-carolina blue': ['/spectra-hoodie-carolina-blue.png'],
  'Heavy Blend™ Zip Hoodie-navy': ['/spectra-hoodie-navy.png'],
  'Heavy Blend™ Zip Hoodie-white': ['/spectra-hoodie-white.png'],
};

// Product ID to images mapping (fallback when title doesn't match)
export const productIdImageMapping: Record<string, string[]> = {
  '403676239': [
    '/all-over-print-boxy-football-jersey-white-front-691f7aca0b347_1764181306453.png',
    '/all-over-print-boxy-football-jersey-white-back-691f7aca0b963_1764181306451.png',
  ],
};

// Get mapped images for a product by title, color variant, or ID
export function getMappedImages(productTitle: string, productId?: string, selectedColor?: string): string[] | null {
  if (!productTitle) {
    if (productId && productIdImageMapping[productId]) {
      return productIdImageMapping[productId];
    }
    return null;
  }

  // Try color-specific match first if color is selected
  if (selectedColor) {
    const titleLower = productTitle.toLowerCase();
    const colorLower = selectedColor.toLowerCase().replace(/\s+/g, ' ').trim();
    
    // Quick check: if product contains "spectra" and color is provided, use spectra-hoodie-{color}
    if (titleLower.includes('spectra') || titleLower.includes('heavy blend')) {
      const colorMap: Record<string, string> = {
        'black': '/spectra-hoodie-black.png',
        'white': '/spectra-hoodie-white.png',
        'navy': '/spectra-hoodie-navy.png',
        'carolina blue': '/spectra-hoodie-carolina-blue.png',
        'carolinablue': '/spectra-hoodie-carolina-blue.png',
      };
      
      for (const [colorKey, imagePath] of Object.entries(colorMap)) {
        if (colorLower.includes(colorKey) || colorKey.includes(colorLower.split(' ')[0])) {
          console.log(`✅ SPECTRA: Found image for color "${selectedColor}": ${imagePath}`);
          return [imagePath];
        }
      }
    }
    
    // Try exact match with various title/color combinations
    let colorKey = `${productTitle}-${selectedColor.toLowerCase()}`;
    if (productImageMapping[colorKey]) {
      console.log(`✅ Found color-specific mapping for: "${colorKey}"`);
      return productImageMapping[colorKey];
    }
    
    // Try with uppercase title
    colorKey = `${productTitle.toUpperCase()}-${selectedColor.toLowerCase()}`;
    if (productImageMapping[colorKey]) {
      console.log(`✅ Found uppercase color mapping for: "${colorKey}"`);
      return productImageMapping[colorKey];
    }
    
    // Try finding any entry that matches product name and color (case-insensitive, fuzzy)
    for (const [key, images] of Object.entries(productImageMapping)) {
      const keyLower = key.toLowerCase();
      
      // Check if both product and color are in the key
      if (keyLower.includes(titleLower.split(' ')[0]) && keyLower.includes(colorLower.split(' ')[0])) {
        console.log(`✅ Found fuzzy color mapping for: "${key}"`);
        return images;
      }
    }
    console.log(`❌ No color mapping found for: "${productTitle}-${selectedColor}"`);
  }
  
  // Try exact title match
  if (productImageMapping[productTitle]) {
    console.log(`✅ Found title mapping for: "${productTitle}"`);
    return productImageMapping[productTitle];
  }
  
  // Try uppercase match
  if (productImageMapping[productTitle.toUpperCase()]) {
    console.log(`✅ Found uppercase mapping for: "${productTitle.toUpperCase()}"`);
    return productImageMapping[productTitle.toUpperCase()];
  }
  
  // Fallback to ID match
  if (productId && productIdImageMapping[productId]) {
    console.log(`✅ Found ID mapping for: "${productId}"`);
    return productIdImageMapping[productId];
  }
  console.log(`❌ No mapping found for title: "${productTitle}" id: "${productId}" color: "${selectedColor}"`);
  return null;
}
