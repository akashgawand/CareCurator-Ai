export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
import { NextResponse } from "next/server";
import "dotenv/config";
import { db } from "@/lib/db";
import { productRecommendations, routineTips } from "@/db/schema";

// Store rate limits per user
const userRateLimits = new Map();
const RECOMMENDATION_DELAY = 3000; // 3 seconds between requests

export async function POST(request) {
  console.log("\n🔄 Product recommendation request started");

  try {
    const body = await request.json();  
    console.log("Request body received, uploadId:", body.uploadId);
    const { analysis, userGoals, budget, uploadId } = body;

    // Check rate limit per uploadId
    const now = Date.now();
    const lastTime = userRateLimits.get(uploadId) || 0;

    if (now - lastTime < RECOMMENDATION_DELAY) {
      const remainingTime = Math.ceil(
        (RECOMMENDATION_DELAY - (now - lastTime)) / 1000
      );
      return NextResponse.json(
        { error: `Please wait ${remainingTime} seconds before requesting again.` },
        { status: 429 }
      );
    }

    if (!analysis) {
      return NextResponse.json(
        { error: "Analysis data is required" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "AI service configuration error" },
        { status: 500 }
      );
    }

    // Update rate limit
    userRateLimits.set(uploadId, now);
    if (userRateLimits.size > 1000) {
      const cutoff = now - RECOMMENDATION_DELAY;
      for (const [id, time] of userRateLimits.entries()) {
        if (time < cutoff) userRateLimits.delete(id);
      }
    }

    const recommendationPrompt = `You are a skincare expert. Analyze this skin condition and provide product recommendations with a daily routine.
IMPORTANT: Return ONLY valid JSON in this exact format:
{
  "recommendations": [
    {
      "skin_issue": "acne",
      "products": [
        {
          "name": "Product Name",
          "brand": "Brand Name",
          "description": "Why this helps",
          "key_ingredients": ["ingredient1", "ingredient2"],
          "price_in_rupees": "₹500-800",
          "buy_link": "https://example.com"
        }
      ]
    }
  ],
  "routine": {
    "morning": [
      {"step": 1, "product": "Cleanser", "how": "Apply to wet face", "why": "Removes oils", "wait": "None"}
    ],
    "night": [
      {"step": 1, "product": "Cleanser", "how": "Massage gently", "why": "Removes dirt", "wait": "None"}
    ]
  }
}
Skin Analysis: ${analysis}
Budget: ${budget || "medium"}
User Goals: ${userGoals || "general improvement"}
Output must be VALID JSON ONLY. Do not include explanations or markdown.`;

    console.log("Sending request to Gemini...");
    console.log("API Key (first 10 chars):", process.env.GEMINI_API_KEY?.substring(0, 10));

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: recommendationPrompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 4096,
            topP: 0.8,
            topK: 20,
          },
          systemInstruction: {
            parts: [
              {
                text: "You are a helpful skincare expert. Be concise and return valid JSON only.",
              },
            ],
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      console.error("❌ Gemini API error:", geminiResponse.status);
      const errorText = await geminiResponse.text();
      console.error("Error details:", errorText);
      return sendFallback();
    }

    const geminiData = await geminiResponse.json();

    console.log("Gemini response received");
    console.log("Finish reason:", geminiData.candidates?.[0]?.finishReason);
    console.log("Usage:", geminiData.usageMetadata);

    if (geminiData.candidates?.[0]?.finishReason === "MAX_TOKENS") {
      console.error("❌ Response was cut off due to token limit");
      return sendFallback();
    }

    const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      console.error("❌ No text in response");
      console.log("Full response:", JSON.stringify(geminiData, null, 2));
      return sendFallback();
    }

    console.log("✅ Got text, length:", text.length);
    console.log("RAW Gemini text preview:", text.substring(0, 300));

    // Clean and parse JSON safely
    let cleaned = text
      .replace(/```[\s\S]*?```/g, "")
      .replace(/```json/g, "")
      .replace(/```\n?/g, "")
      .trim();

    // Remove text outside the first and last braces
    cleaned = cleaned.replace(/^[^{]+/, "").replace(/[^}]+$/, "");

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
      console.log("✅ JSON parsed successfully");
    } catch (e) {
      console.error("❌ JSON parse error:", e.message);
      console.error("Attempted to parse:", cleaned.substring(0, 500));
      return sendFallback();
    }

    // Validate structure
    if (
      !parsed.recommendations ||
      !Array.isArray(parsed.recommendations) ||
      parsed.recommendations.length === 0
    ) {
      console.error("❌ Missing or invalid recommendations array");
      return sendFallback();
    }

    if (
      !parsed.routine ||
      !parsed.routine.morning ||
      !parsed.routine.night
    ) {
      console.error("❌ Missing or invalid routine structure");
      return sendFallback();
    }

    console.log(
      "✅ Validation passed! Found",
      parsed.recommendations.length,
      "categories"
    );

    // Save to DB
    if (uploadId) {
      try {
        console.log("💾 Saving to database...");

        for (const category of parsed.recommendations) {
          if (!category.products || !Array.isArray(category.products)) {
            console.warn(`⚠️ Skipping category ${category.skin_issue} - no products array`);
            continue;
          }

          for (const product of category.products) {
            await db.insert(productRecommendations).values({
              uploadId: uploadId,
              skinIssue: category.skin_issue,
              productName: product.name,
              brand: product.brand,
              description: product.description,
              keyIngredients: product.key_ingredients,
              priceInRupees: product.price_in_rupees || product.price_range,
              buyLink: product.buy_link,
              imageUrl: product.image_url || null,
            });
          }
        }

        await db.insert(routineTips).values({
          uploadId: uploadId,
          routineData: parsed.routine,
        });

        console.log("✅ Database save successful");
      } catch (dbError) {
        console.error("❌ Database error:", dbError);
      }
    } else {
      console.log("ℹ️ No uploadId provided, skipping database save");
    }

    // Return parsed JSON (not stringified)
    return NextResponse.json({
      success: true,
      recommendations: parsed,
    });
  } catch (error) {
    console.error("❌ Unexpected error:", error.message);
    console.error("Stack:", error.stack);
    return sendFallback();
  }
}

function sendFallback() {
  console.log("⚠️ Returning fallback recommendations");
  return NextResponse.json({
    success: true,
    recommendations: {
      recommendations: [
        {
          skin_issue: "general care",
          products: [
            {
              name: "Cetaphil Gentle Skin Cleanser",
              brand: "Cetaphil",
              description: "Gentle daily cleanser for all skin types",
              key_ingredients: ["Glycerin", "Cetyl Alcohol"],
              price_in_rupees: "₹450-650",
              buy_link: "https://www.amazon.in/dp/B003D57ZMU",
            },
            {
              name: "The Ordinary Niacinamide 10% + Zinc 1%",
              brand: "The Ordinary",
              description: "Reduces blemishes and congestion",
              key_ingredients: ["Niacinamide", "Zinc"],
              price_in_rupees: "₹600-750",
              buy_link:
                "https://www.nykaa.com/the-ordinary-niacinamide-10-zinc-1/p/1186388",
            },
            {
              name: "Minimalist Sunscreen SPF 50",
              brand: "Minimalist",
              description: "Lightweight PA++++ broad spectrum",
              key_ingredients: ["Zinc Oxide", "Titanium Dioxide"],
              price_in_rupees: "₹349-399",
              buy_link: "https://beminimalist.co/products/spf-50-pa-sunscreen",
            },
          ],
        },
      ],
      routine: {
        morning: [
          {
            step: 1,
            product: "Gentle Cleanser",
            how: "Apply to damp face, massage gently",
            why: "Removes overnight oils",
            wait: "None",
          },
          {
            step: 2,
            product: "Sunscreen SPF 50",
            how: "Apply generously 15 mins before going out",
            why: "Protects from UV damage",
            wait: "15 minutes",
          },
        ],
        night: [
          {
            step: 1,
            product: "Gentle Cleanser",
            how: "Massage in circular motions",
            why: "Removes dirt and makeup",
            wait: "None",
          },
          {
            step: 2,
            product: "Moisturizer",
            how: "Apply to slightly damp skin",
            why: "Locks in hydration overnight",
            wait: "None",
          },
        ],
      },
    },
  });
}
