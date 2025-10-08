import { NextResponse } from "next/server";
import { db, uploads } from "@/lib/db";
import "dotenv/config";

// Rate limiting variables
let lastRequestTime = 0;
const RATE_LIMIT_DELAY = 120000; // 2 minutes between requests

export async function POST(request) {
  try {
    // Step 1: Rate limiting check
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;

    if (timeSinceLastRequest < RATE_LIMIT_DELAY) {
      const remainingTime = Math.ceil(
        (RATE_LIMIT_DELAY - timeSinceLastRequest) / 1000
      );
      return NextResponse.json(
        {
          error: "Rate limit protection active",
          message: `Please wait ${remainingTime} more seconds.`,
          retryAfter: remainingTime,
        },
        { status: 429 }
      );
    }

    // Step 2: Parse request
    const body = await request.json();
    const { imageUrl, prompt, userGoals, budget } = body;

    if (!imageUrl) {
      return NextResponse.json(
        { error: "Image URL is required" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key not configured" },
        { status: 500 }
      );
    }

    lastRequestTime = now;

    // Step 3: Fetch and process image
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch image: ${imageResponse.status}`);
    }

    const imageBuffer = await imageResponse.arrayBuffer();
    if (imageBuffer.byteLength > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image too large. Please use an image under 5MB." },
        { status: 400 }
      );
    }

    const base64Image = Buffer.from(imageBuffer).toString("base64");
    const mimeType = imageResponse.headers.get("content-type") || "image/jpeg";

    console.log("Image details:", {
      size: imageBuffer.byteLength,
      mimeType: mimeType,
      base64Length: base64Image.length,
      base64Preview: base64Image.substring(0, 50),
    });

    // Step 4: Call Gemini API
    const optimizedPrompt = `Analyze this skin image and provide a detailed JSON response with the following structure:

{
  "summary": "Brief overview of overall skin condition",
  "analysis": {
    "acne": {"severity": "none/mild/moderate/severe", "notes": "description"},
    "pigmentation": {"severity": "none/mild/moderate/severe", "notes": "description"},
    "texture": {"quality": "smooth/rough/uneven", "notes": "description"},
    "wrinkles": {"severity": "none/mild/moderate/severe", "notes": "description"},
    "under_eye": {"severity": "none/mild/moderate/severe", "notes": "description"}
  }
}

Return ONLY valid JSON, no markdown formatting.`;

    const geminiRequestBody = {
      contents: [
        {
          parts: [
            { text: optimizedPrompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Image,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        topK: 20,
        topP: 0.7,
        maxOutputTokens: 2048, 
      },
    };

    // ✅ FIXED: Updated to Gemini 2.5 Flash (1.5 models are retired)
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(geminiRequestBody),
      }
    );

    if (!geminiResponse.ok) {
      const errorData = await geminiResponse.json().catch(() => ({}));
      console.error("Gemini API error:", errorData);

      if (geminiResponse.status === 429) {
        return NextResponse.json(
          { error: "API rate limit exceeded", retryAfter: 180 },
          { status: 429 }
        );
      }
      throw new Error(
        `Gemini API error: ${geminiResponse.status} - ${
          errorData.error?.message || "Unknown error"
        }`
      );
    }

    const geminiData = await geminiResponse.json();

    // Debug logging
    console.log("Full Gemini Response:", JSON.stringify(geminiData, null, 2));

    // Check if we got a valid response
    if (!geminiData.candidates || geminiData.candidates.length === 0) {
      console.error("No candidates in response. Possible reasons:");
      console.error("- Image may violate content policy");
      console.error("- Image format not supported");
      console.error("- Prompt safety filter triggered");
      console.error("Full response:", geminiData);

      throw new Error(
        geminiData.promptFeedback?.blockReason
          ? `Content filtered: ${geminiData.promptFeedback.blockReason}`
          : "Gemini API returned no analysis. The image may not be suitable for analysis."
      );
    }

    const candidate = geminiData.candidates[0];
    console.log("Candidate data:", JSON.stringify(candidate, null, 2));

    // Check for finish reason issues
    if (candidate.finishReason && candidate.finishReason !== "STOP") {
      console.error("Unusual finish reason:", candidate.finishReason);
      throw new Error(`Analysis stopped: ${candidate.finishReason}`);
    }

    const analysis = candidate.content?.parts?.[0]?.text;

    if (!analysis) {
      console.error("No text in response parts");
      console.error("Content structure:", candidate.content);
      throw new Error("Gemini API returned empty analysis");
    }

    console.log("Raw analysis text:", analysis.substring(0, 200));

    // Validate that the response looks like JSON
    const trimmedAnalysis = analysis.trim();
    if (!trimmedAnalysis.startsWith("{") && !trimmedAnalysis.startsWith("[")) {
      console.error(
        "Invalid JSON response from Gemini:",
        trimmedAnalysis.substring(0, 500)
      );
      throw new Error("AI did not return valid analysis format");
    }

    // Step 5: Save to database
    const [savedUpload] = await db
      .insert(uploads)
      .values({
        imageUrl: imageUrl,
        analysisResult: analysis,
        userGoals: userGoals || null,
        budget: budget || null,
      })
      .returning();

    console.log("Data saved to database:", savedUpload.id);

    // Step 6: Return response with upload ID
    return NextResponse.json({
      success: true,
      uploadId: savedUpload.id,
      imageUrl,
      analysis,
      processingTime: Date.now() - now,
    });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      {
        error: "Failed to analyze image",
        message: error.message,
      },
      { status: 500 }
    );
  }
}
