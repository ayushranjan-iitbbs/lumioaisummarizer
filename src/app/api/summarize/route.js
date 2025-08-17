// src/app/api/summarize/route.js
import { NextResponse } from "next/server";
import Groq from "groq-sdk"; // ✅ Use groq-sdk if using Groq

export async function POST(req) {
  try {
    const { transcript, prompt } = await req.json();

    if (!transcript) {
      return NextResponse.json(
        { error: "Please provide a meeting transcript." },
        { status: 400 }
      );
    }

    const client = new Groq({
      apiKey: process.env.GROQ_API_KEY, // ✅ Must set in .env
    });

    const resp = await client.chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful AI assistant that summarizes meeting transcripts clearly and concisely.",
        },
        {
          role: "user",
          content: `Transcript: ${transcript}\n\nPrompt: ${prompt || "Summarize the key points."}`,
        },
      ],
    });

    return NextResponse.json({
      summary: resp.choices[0].message.content,
    });
  } catch (err) {
    console.error("Summarize API Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to summarize transcript." },
      { status: 500 }
    );
  }
}
