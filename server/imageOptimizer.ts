import sharp from 'sharp';
import { Request, Response } from 'express';

export async function optimizeImage(req: Request, res: Response) {
  const imageUrl = req.query.url as string;
  const width = req.query.w ? parseInt(req.query.w as string) : 800;
  const quality = req.query.q ? parseInt(req.query.q as string) : 80;

  if (!imageUrl) {
    return res.status(400).send('Image URL is required');
  }

  try {
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error('Failed to fetch image');
    
    const buffer = Buffer.from(await response.arrayBuffer());
    
    const optimized = await sharp(buffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();

    res.set('Content-Type', 'image/webp');
    res.set('Cache-Control', 'public, max-age=31536000');
    res.send(optimized);
  } catch (error) {
    console.error('Image optimization error:', error);
    res.redirect(imageUrl);
  }
}
