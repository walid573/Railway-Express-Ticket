import { Router } from "express";
import { GoogleGenAI } from "@google/genai";
import { getGeminiKey } from "@/config/env";
import { authMiddleware } from "@/shared/middleware/auth";
import { findRelevantFaqs } from "./faq";
import { buildChatDataContext } from "./chat-data";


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


chatRoutes.post("/general", authMiddleware(), async (req, res) => {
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
            ? `\n\nInternal FAQ (use only this for policy questions):\n${matches.map((faq, index) => `${index + 1}. Q: ${faq.question}\nA: ${faq.answer}`).join("\n")}`
            : "";
        const dataContext = req.user ? await buildChatDataContext(req.user, text) : "";
        const dataSection = dataContext ? `\n\n${dataContext}` : "";
        const instruction = `You are Railway Express support. Answer briefly. Use only the Internal FAQ for policies and only the Verified account data for bookings and transactions. Do not invent policies or ids.${faqContext}${dataSection}`;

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