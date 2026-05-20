const { GoogleGenerativeAI } = require("@google/generative-ai");

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  /**
   * Suggest Reply — FREE feature
   * Uses last 10 messages as context, returns 3 short reply options.
   */
  async suggestReply(messages, lastMessage) {
    try {
      const context = messages
        .slice(-10)
        .map((m) => `${m.user.name}: ${m.text}`)
        .join("\n");

      const prompt = `You are a helpful assistant in a group chat. Based on this conversation:

${context}

The last message was: "${lastMessage}"

Suggest exactly 3 short, natural reply options (1-2 sentences each). 
Return ONLY a valid JSON array of 3 strings. No explanation, no markdown, no backticks.
Example format: ["Sure, that sounds great!", "I'm not sure about that.", "Can you tell me more?"]`;

      const result = await this.model.generateContent(prompt);
      const text = result.response.text().trim();

      // Strip markdown code fences if Gemini adds them
      const cleaned = text.replace(/```json|```/gi, "").trim();
      const suggestions = JSON.parse(cleaned);

      if (!Array.isArray(suggestions)) throw new Error("Not an array");
      return suggestions.slice(0, 3);
    } catch (error) {
      console.error("GeminiService.suggestReply error:", error.message);
      throw new Error("Failed to generate reply suggestions. Check your GEMINI_API_KEY.");
    }
  }

  /**
   * Summarize Chat — PREMIUM feature
   * Summarizes entire conversation into bullet points.
   */
  async summarizeChat(messages) {
    try {
      if (messages.length === 0) {
        return "• No messages in the chat yet.";
      }

      const conversation = messages
        .map((m) => `${m.user.name}: ${m.text}`)
        .join("\n");

      const prompt = `Summarize this group chat conversation in 3-5 bullet points.
Focus on: main topics discussed, decisions made, key information shared.
Be concise. Start each point with •.
Do not add a title or intro — just the bullet points.

Chat:
${conversation}`;

      const result = await this.model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      console.error("GeminiService.summarizeChat error:", error.message);
      throw new Error("Failed to summarize chat. Check your GEMINI_API_KEY.");
    }
  }
}

module.exports = new GeminiService();
