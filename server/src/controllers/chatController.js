import { chat } from "../services/claudeService.js";

export async function handleChat(req, res) {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array required" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const text = await chat(messages, (chunk) => {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    });

    res.write(
      `data: ${JSON.stringify({ type: "response", content: text })}\n\n`
    );
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error("Chat error:", err);
    res.write(
      `data: ${JSON.stringify({ type: "error", content: err.message })}\n\n`
    );
    res.write("data: [DONE]\n\n");
    res.end();
  }
}
