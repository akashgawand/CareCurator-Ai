export async function analyzeImageWithGemini(imageUrl) {
  try {
    // CRITICAL: Must fetch image from URL and convert to base64
    // Gemini CANNOT accept direct URLs in inlineData
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      throw new Error('Failed to fetch image from URL');
    }
    
    const imageBuffer = await imageResponse.arrayBuffer();
    const base64Image = Buffer.from(imageBuffer).toString('base64');
    const mimeType = imageResponse.headers.get('content-type') || 'image/jpeg';
    
    const prompt = process.env.NEXT_PUBLIC_PROMPT_TO_ANALYZE || 
      "Analyze this face image for skin issues. Provide a JSON report detailing any visible: Acne/Pores (pimples, blackheads, large pores) Pigmentation (dark spots, sun damage) Texture (unevenness, oiliness, dryness) Lines (wrinkles, fine lines) Under-eye circles/puffiness.";
    
    const body = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              // FIXED: Must use 'inline_data' (with underscore), not 'inlineData'
              inline_data: {
                mime_type: mimeType, // Use actual MIME type from response
                data: base64Image, // FIXED: Must be base64 string, not URL
              },
            },
          ],
        },
      ],
    };

    // UPDATED: Using gemini-1.5-pro (latest model with vision)
    // gemini-pro-vision is deprecated
    const response = await fetch(
`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`  ,
{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Gemini API error:', errorData);
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
    
  } catch (error) {
    console.error('Gemini analysis error:', error);
    throw error;
  }
}