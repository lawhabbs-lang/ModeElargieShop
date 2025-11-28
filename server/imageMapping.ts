// Product image mapping - only active products with uploaded images
export const productImageMapping: Record<string, string[]> = {
  'SPECTRA HOODIE': ['/spectra-hoodie-black.png', '/spectra-hoodie-carolina-blue.png', '/spectra-hoodie-navy.png', '/spectra-hoodie-white.png'],
};

// Get mapped images for a product by title (simple lookup)
export function getMappedImages(productTitle: string): string[] | null {
  if (!productTitle) return null;
  return productImageMapping[productTitle] || null;
}
