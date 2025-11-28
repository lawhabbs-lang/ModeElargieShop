// Manual image mapping for Printful products
// Maps product titles/IDs to custom image arrays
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
  // INKRIFT HOODIE 2 (CAMO) - using uploaded mockup images
  'INKRIFT HOODIE 2 (CAMO)': [
    '/inkrift-camo-man.png',
    '/inkrift-camo-couple.png',
    '/inkrift-camo-hood.png',
  ],
  // INKRIFT HOODIE 3 (CAMO) - using uploaded mockup images
  'INKRIFT HOODIE 3 (CAMO)': [
    '/inkrift-camo-man.png',
    '/inkrift-camo-couple.png',
    '/inkrift-camo-hood.png',
  ],
  // Zyr Hoodie (ROMANTIC) - using uploaded mockup images (various possible titles)
  'Zyr Hoodie (ROMANTIC)': [
    '/zyr-romantic-flat.png',
    '/zyr-romantic-man.png',
    '/zyr-romantic-couple.png',
    '/zyr-romantic-woman.png',
  ],
  'Zyr Romantic Hoodie': [
    '/zyr-romantic-flat.png',
    '/zyr-romantic-man.png',
    '/zyr-romantic-couple.png',
    '/zyr-romantic-woman.png',
  ],
  'ZYR ROMANTIC HOODIE': [
    '/zyr-romantic-flat.png',
    '/zyr-romantic-man.png',
    '/zyr-romantic-couple.png',
    '/zyr-romantic-woman.png',
  ],
  'Zyr Hoodie': [
    '/zyr-romantic-flat.png',
    '/zyr-romantic-man.png',
    '/zyr-romantic-couple.png',
    '/zyr-romantic-woman.png',
  ],
};

// Product ID to images mapping (fallback when title doesn't match)
export const productIdImageMapping: Record<string, string[]> = {
  '403676239': [
    '/all-over-print-boxy-football-jersey-white-front-691f7aca0b347_1764181306453.png',
    '/all-over-print-boxy-football-jersey-white-back-691f7aca0b963_1764181306451.png',
  ],
};

// Get mapped images for a product by title or ID
export function getMappedImages(productTitle: string, productId?: string): string[] | null {
  // Try title match first
  if (productTitle && productImageMapping[productTitle]) {
    return productImageMapping[productTitle];
  }
  // Fallback to ID match
  if (productId && productIdImageMapping[productId]) {
    return productIdImageMapping[productId];
  }
  return null;
}
