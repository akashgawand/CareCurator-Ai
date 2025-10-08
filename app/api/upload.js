import multer from 'multer';
import { connectToDatabase, db } from '@/db/schema';
import { images } from '../../db/schema';
import { uploadToBlob } from '../../lib/blob';
import { analyzeImageWithGemini } from '../../lib/gemini';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export const config = {
  api: {
    bodyParser: false,
  },
};

function runMiddleware(req, res, fn) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectToDatabase();
    
    // Run multer middleware
    await runMiddleware(req, res, upload.single('image'));

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { prompt } = req.body || {};
    const customPrompt = prompt || "Describe this image in detail";

    // Upload to Vercel Blob
    const filename = Date.now() + '-' + req.file.originalname;
    const blobResult = await uploadToBlob(req.file.buffer, filename);

    // Analyze image with Gemini using blob URL
    const analysis = await analyzeImageWithGemini(blobResult.url, customPrompt);

    // Save metadata and blob URL to PostgreSQL
    const result = await db.insert(images).values({
      filename: filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      blobUrl: blobResult.url,
      geminiAnalysis: analysis,
    }).returning({ id: images.id });

    res.status(200).json({
      success: true,
      imageId: result[0].id,
      blobUrl: blobResult.url,
      analysis: analysis,
      message: 'Image uploaded to Blob storage and analyzed successfully',
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload and analyze image' });
  }
}
