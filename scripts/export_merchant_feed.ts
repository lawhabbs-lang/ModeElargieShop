import fs from 'fs';
import path from 'path';
import { parse } from 'json2csv';

async function exportProducts() {
  try {
    console.log('Fetching products from local API...');
    const response = await fetch('http://localhost:5000/api/products');
    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }
    const products = await response.json();

    if (!Array.isArray(products)) {
      throw new Error('Expected products to be an array');
    }

    console.log(`Found ${products.length} products. Processing...`);

    const baseUrl = 'https://mode-elargie.replit.app'; // Fallback base URL

    const merchantProducts = products.map(p => {
      const price = p.price || 0;
      const currency = p.currency || 'USD';
      
      return {
        id: `${p.provider}-${p.id}`,
        title: p.title,
        description: p.description || p.title,
        link: `${baseUrl}/product/${p.id}`,
        image_link: p.images && p.images[0] ? p.images[0] : '',
        availability: 'in_stock',
        price: `${price} ${currency}`,
        brand: 'MODE ÉLARGIE',
        condition: 'new',
        google_product_category: 'Apparel & Accessories > Clothing',
        shipping: 'Calculated at checkout'
      };
    });

    // Save as JSON
    const jsonPath = path.resolve(process.cwd(), 'products_export.json');
    fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2));
    console.log(`JSON export saved to: ${jsonPath}`);

    // Save as CSV
    const csvPath = path.resolve(process.cwd(), 'products_for_merchant.csv');
    const csv = parse(merchantProducts);
    fs.writeFileSync(csvPath, csv);
    console.log(`CSV export saved to: ${csvPath}`);

    console.log('\nExport complete!');
    console.log('You can now download these files from the file tree on the left.');
  } catch (error) {
    console.error('Export failed:', error);
  }
}

exportProducts();
