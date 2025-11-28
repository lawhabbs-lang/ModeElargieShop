// Product image mapping - currently empty
// Add product titles and image paths as needed
export const productImageMapping: Record<string, string[]> = {
};

export function getMappedImages(productTitle: string): string[] | null {
  if (!productTitle) return null;
  return productImageMapping[productTitle] || null;
}
