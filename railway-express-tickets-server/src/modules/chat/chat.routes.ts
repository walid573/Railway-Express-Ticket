import { Router } from "express";
import { GoogleGenAI } from "@google/genai";
import { getGeminiKey } from "@/config/env";
import { findRelevantFaqs } from "./faq";


export const chatRoutes = Router();


const env = getGeminiKey();

const ai = new GoogleGenAI({apiKey: env.gemini_api_key});

chatRoutes.get("/general", async (_req, res) => {
    try {
        if (!env.gemini_api_key || !env.gemini_ai_model) {
            res.status(500).json({ error: "GEMINI_API_KEY and GEMINI_AI_MODEL must be set" });
            return;
        }

        const interactions = await ai.interactions.create({
            model: env.gemini_ai_model,
            input: "Explain in one line How tomato becomes red"

        });

        res.json({ msg: interactions.output_text ?? "" });
    } catch (error) {
        console.error("Gemini request failed:", error);
        res.status(500).json({
            error: error instanceof Error ? error.message : "Gemini request failed"
        });
    }
});


chatRoutes.post("/general", async (req, res) => {
    try {
        if (!env.gemini_api_key || !env.gemini_ai_model) {
            res.status(500).json({ error: "GEMINI_API_KEY and GEMINI_AI_MODEL must be set" });
            return;
        }

        const { text } = req.body as { text?: string };
        if (!text?.trim()) {
            res.status(400).json({ error: "Chat text is required" });
            return;
        }

        const matches = findRelevantFaqs(text);
        const faqContext = matches.length
            ? `\n\nInternal FAQ:\n${matches.map((faq, index) => `${index + 1}. Q: ${faq.question}\nA: ${faq.answer}`).join("\n")}`
            : "";
        const instruction = matches.length
            ? `You are Railway Express support. Answer the user's question using only the Internal FAQ below. Keep it short and do not invent policies that are not listed.${faqContext}`
            : "You are Railway Express support. Answer the user's question briefly and helpfully.";

        const interactions = await ai.interactions.create({
            model: env.gemini_ai_model,
            input: `${instruction}\n\nUser question: ${text.trim()}`
        });

        res.json({ msg: interactions.output_text ?? "" });
    } catch (error) {
        console.error("Gemini request failed:", error);
        res.status(500).json({
            error: error instanceof Error ? error.message : "Gemini request failed"
        });
    }
});


chatRoutes.get("/stream", async (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    const stream = await ai.interactions.create({
            model: env.gemini_ai_model,
            input: "Explain in one line: How potato fires good for health",
            stream: true

        });


    for await (const event of stream) {
        console.log(event);
        
    }

    console.log("Streaming completed");

    res.end()
    
})