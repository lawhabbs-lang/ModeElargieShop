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
  // INKRIFT HOODIE 3 (CAMO) - using uploaded mockup images
  'INKRIFT HOODIE 3 (CAMO)': [
    '/inkrift-camo-man.png',
    '/inkrift-camo-couple.png',
    '/inkrift-camo-hood.png',
  ],
  // Zyr Hoodie - using uploaded mockup images
  'Zyr Hoodie': [
    '/zyr-hoodie-1.png',
    '/zyr-hoodie-2.png',
    '/zyr-hoodie-3.png',
    '/zyr-hoodie-4.png',
  ],
  // INKRIFT HOODIE 2 (CAMO) - using uploaded mockup images
  'INKRIFT HOODIE 2 (CAMO)': [
    '/inkrift-camo-2-back.png',
    '/inkrift-camo-2-front-1.png',
    '/inkrift-camo-2-couple.png',
    '/inkrift-camo-2-front-2.png',
  ],
  // Zyr Hoodie (ROMANTIC) - using uploaded mockup images
  'Zyr Hoodie (ROMANTIC)': [
    '/zyr-romantic-back.png',
    '/zyr-romantic-couple.png',
    '/zyr-romantic-woman.png',
    '/zyr-romantic-man.png',
  ],
  // SPECTRA HOODIE - using uploaded mockup images
  'SPECTRA HOODIE': [
    '/spectra-hoodie-1.png',
    '/spectra-hoodie-2.png',
    '/spectra-hoodie-3.png',
  ],
  'Spectra Hoodie': [
    '/spectra-hoodie-1.png',
    '/spectra-hoodie-2.png',
    '/spectra-hoodie-3.png',
  ],
  'Unisex Heavy Blend Zip Hoodie': [
    '/spectra-hoodie-1.png',
    '/spectra-hoodie-2.png',
    '/spectra-hoodie-3.png',
  ],
  // GE3K - using uploaded mockup images (black, indigo blue, sand)
  'GE3K': [
    '/ge3k-1.jpg',
    '/ge3k-2.jpg',
    '/ge3k-3.jpg',
    '/ge3k-4.jpg',
    '/ge3k-5.jpg',
    '/ge3k-6.jpg',
  ],
  // Mode Unisex Hoodie - using uploaded mockup images (black, indigo blue, military green)
  'Mode Unisex Hoodie': [
    '/mode-1.jpg',
    '/mode-2.jpg',
    '/mode-3.jpg',
    '/mode-4.jpg',
    '/mode-5.jpg',
    '/mode-6.jpg',
  ],
  // Bodycon dress - using uploaded mockup images
  'Bodycon dress': [
    '/bodycon-dress-1.png',
    '/bodycon-dress-2.png',
  ],
  // Women's Recycled Athletic Shorts - using uploaded mockup images (multiple possible titles)
  'Women\'s Recycled Athletic Shorts': [
    '/shorts-1.png',
    '/shorts-2.png',
    '/shorts-3.png',
  ],
  'Recycled Athletic Shorts': [
    '/shorts-1.png',
    '/shorts-2.png',
    '/shorts-3.png',
  ],
  'All-Over Print Recycled Athletic Shorts': [
    '/shorts-1.png',
    '/shorts-2.png',
    '/shorts-3.png',
  ],
  'Women\'s Recycled Athletic Shorts (Red)': [
    '/shorts-1.png',
    '/shorts-2.png',
    '/shorts-3.png',
  ],
  'All-Over Print Women\'s Recycled Athletic Shorts': [
    '/shorts-1.png',
    '/shorts-2.png',
    '/shorts-3.png',
  ],
  // Recycled high-waisted bikini - using uploaded mockup images
  'Recycled high-waisted bikini': [
    '/bikini-1.png',
    '/bikini-2.png',
    '/bikini-3.png',
  ],
  // Boxed W/ LED Luxury Openwork Watch - ShineOn luxury watch with product renders
  'Boxed W/ LED Luxury Openwork Watch': [
    '/Product-Render-11429_1764487987033.jpg',
    '/Product-Render-11433_1764487987034.jpg',
    '/Product-Render-11434_1764487987035.jpg',
    '/Product-Render-11443_1764487987036.jpg',
    '/Product-Render-11450_1764487987036.jpg',
  ],
  // Black Chronograph Watch w/ Mahogany Luxury Box - ShineOn luxury watch
  'Black Chronograph Watch w/ Mahogany Luxury Box': [
    '/Product-Render-12008_1764488724394.jpg',
    '/Product-Render-12009_1764488724397.jpg',
    '/Product-Render-12011_1764488724399.jpg',
    '/Product-Render-12014_1764488724400.jpg',
    '/Product-Render-12016_1764488724400.jpg',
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
