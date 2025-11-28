// Product image mapping - maps product titles to custom image arrays
// These images are used instead of API defaults when available
export const productImageMapping: Record<string, string[]> = {
  'ME-R1 Football Jersey': [
    '/all-over-print-boxy-football-jersey-white-front-691f7aca0b347_1764181306453.png',
    '/all-over-print-boxy-football-jersey-white-back-691f7aca0b963_1764181306451.png',
  ],
  'WF Football Jersey': ['/wf-white-front.png', '/wf-white-back.png', '/wf-white-both.png'],
  '-ME- High Fashion Jersey': ['/me-hfj-front.png', '/me-hfj-back.png'],
  'J1s-basketball jersey': ['/j1s-first.png', '/j1s-woman-waist.png', '/j1s-back.png'],
  'INKRIFT HOODIE 4F': ['/inkrift-man.png', '/inkrift-woman.png', '/inkrift-couple.png'],
  'INKRIFT HOODIE 3 (CAMO)': ['/inkrift-camo-man.png', '/inkrift-camo-couple.png', '/inkrift-camo-hood.png'],
  'Zyr Hoodie (ROMANTIC)': ['/zyr-romantic-flat.png', '/zyr-romantic-man.png', '/zyr-romantic-couple.png', '/zyr-romantic-woman.png'],
  'INKRIFT HOODIE 2 (CAMO)': ['/inkrift2-camo-back.png', '/inkrift2-camo-man.png', '/inkrift2-camo-hood.png', '/inkrift2-camo-woman.png', '/inkrift2-camo-couple.png'],
  'Zyr Hoodie': ['/zyr-purple-back.png', '/zyr-purple-man.png', '/zyr-purple-woman.png', '/zyr-purple-couple.png', '/zyr-purple-hood.png'],
  'SPECTRA HOODIE': ['/spectra-hoodie-black.png', '/spectra-hoodie-carolina-blue.png', '/spectra-hoodie-navy.png', '/spectra-hoodie-white.png'],
};

// Get mapped images for a product by title (simple lookup, no color matching)
export function getMappedImages(productTitle: string): string[] | null {
  if (!productTitle) return null;
  return productImageMapping[productTitle] || null;
}
