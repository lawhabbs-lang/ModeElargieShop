// Manual image mapping for Printful products
// Maps product titles/IDs to custom image arrays
export const productImageMapping: Record<string, string[]> = {
  // ME-R1 Football Jersey - using uploaded mockup images
  'ME-R1 Football Jersey': [
    '/attached_assets/all-over-print-boxy-football-jersey-white-front-691f7aca0b347_1764181306453.png',
    '/attached_assets/all-over-print-boxy-football-jersey-white-back-691f7aca0b963_1764181306451.png',
  ],
};

// Get mapped images for a product
export function getMappedImages(productTitle: string): string[] | null {
  return productImageMapping[productTitle] || null;
}
