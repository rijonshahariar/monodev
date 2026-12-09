import { OpenAI } from "openai";
import "dotenv/config";
if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY environment variable is required");
}
const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
    maxRetries: 3,
    timeout: 60000,
    defaultHeaders: {
        "HTTP-Referer": process.env.OPENROUTER_HTTP_REFERER,
        "X-Title": process.env.OPENROUTER_APP_NAME || "MonoDev",
    },
});
export const OPENROUTER_MODEL = "particle-ai/particle-1:free";
export const OPENROUTER_REASONING = {
    enabled: true,
};
export const createOpenRouterChatCompletion = (body) => openai.chat.completions.create(body);
export default openai;
