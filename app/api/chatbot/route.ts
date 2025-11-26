import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = "gemini-2.5-flash";

export async function POST(req: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json(
      { response: "Failed: Gemini API key is missing" },
      { status: 500 }
    );
  }

  try {
    const { prompt, feedbacks } = await req.json();

    const feedbackText = feedbacks
      .map((f: any) => {
        const responsesText = f.responses
          .map((r: any, i: number) => `${i + 1}. ${r.text}`)
          .join("\n");
        return `Feedback Title: ${f.title}\nDescription: ${
          f.description || "N/A"
        }\nResponses:\n${responsesText}\n`;
      })
      .join("\n-------------------\n");

    const fullPrompt = `
You are an admin assistant analyzing feedback data. Your role is to provide insights and answers based on the feedback provided.

FEEDBACK DATA:
${feedbackText}

ADMIN'S QUESTION:
${prompt}

Please provide a helpful, analytical response based on the feedback data above. Focus on patterns, insights, and actionable information from the feedback.
`;

    const contents = [
      {
        role: "user",
        parts: [{ text: fullPrompt }],
      },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: contents,

          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Gemini API error: ${res.status} - ${errorText}`);
    }

    const data = await res.json();

    const generatedText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response generated";

    return NextResponse.json({ response: generatedText });
  } catch (error: any) {
    console.error("Chatbot error:", error);
    return NextResponse.json(
      {
        response: `Failed to generate response. Error: ${
          error.message || error.toString()
        }`,
      },
      { status: 500 }
    );
  }
}
