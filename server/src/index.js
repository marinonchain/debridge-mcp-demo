import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import chatRouter from "./routes/chat.js";
import { connectMcp } from "./services/mcpService.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const PORT = process.env.PORT || 3001;
const WEBAPP_ORIGIN = process.env.WEBAPP_ORIGIN || "http://localhost:5173";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Missing ANTHROPIC_API_KEY in .env");
  process.exit(1);
}

const app = express();

app.use(cors({ origin: WEBAPP_ORIGIN }));
app.use(express.json());
app.use(chatRouter);

await connectMcp();
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
