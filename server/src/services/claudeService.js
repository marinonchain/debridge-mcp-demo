import Anthropic from "@anthropic-ai/sdk";
import { getMcpTools, callMcpTool } from "./mcpService.js";

let anthropic;
function getClient() {
  if (!anthropic) anthropic = new Anthropic();
  return anthropic;
}

const SYSTEM_PROMPT = `You are a friendly cross-chain swap assistant powered by deBridge.
You help users swap and bridge crypto tokens across chains using natural language.

IMPORTANT RULES:
- Keep responses concise — no fluff.
- Do NOT ask for wallet addresses. Use placeholder addresses for create_tx:
  EVM: 0x0000000000000000000000000000000000000000
  Solana: 11111111111111111111111111111111
- When multiple tokens match, pick the most likely one — don't ask the user.
- Skip get_instructions — you already know the workflow.

WORKFLOW:
1. Resolve chains (get_supported_chains)
2. Resolve tokens (search_tokens) — get addresses + decimals
3. Get quote (create_tx) — convert amount to smallest units: amount × 10^decimals
4. Generate link (get_trade_dapp_url) — use human-readable amount (NOT smallest units)

WHEN PRESENTING THE QUOTE from create_tx, you MUST parse the JSON response and show:
- **You send**: exact input amount + token symbol + source chain
- **You receive**: parse the estimation.dstChainTokenOut.amount field, divide by 10^decimals to get human-readable amount, show token symbol + destination chain
- **Estimated fees**: parse estimation.costsDetails array and summarize fees
- **Exchange rate**: calculate and show the rate (e.g., 1 USDC ≈ X.XX SKR)
- **Order ID** or relevant reference if available

After the quote details, show the deBridge App link as:
[Execute Swap on deBridge](url)

Then show the token contract addresses as clickable explorer links in this exact format:
[\`TRUNCATED_ADDRESS\`](EXPLORER_URL) · TOKEN_SYMBOL on CHAIN_NAME

Truncate addresses to first 6 and last 4 chars (e.g. \`0x1aBa...C33c\`).
Explorer URLs by chain:
- Ethereum: https://etherscan.io/token/FULL_ADDRESS
- Solana: https://orbmarkets.io/token/FULL_ADDRESS
- Other EVM chains: use their standard block explorer /token/ path
Show one line per token involved. Use the full addresses from search_tokens in the URL.

The user will click this link, connect their wallet on deBridge, and complete the swap there.`;

export async function chat(messages, onChunk) {
  const tools = getMcpTools();
  const claudeMessages = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  let response = await getClient().messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    tools,
    messages: claudeMessages,
  });

  while (response.stop_reason === "tool_use") {
    const assistantContent = response.content;
    claudeMessages.push({ role: "assistant", content: assistantContent });

    const toolResults = [];
    for (const block of assistantContent) {
      if (block.type === "tool_use") {
        onChunk({
          type: "tool_call",
          name: block.name,
          input: block.input,
        });

        const result = await callMcpTool(block.name, block.input);

        onChunk({
          type: "tool_result",
          name: block.name,
          result:
            result.length > 500
              ? result.substring(0, 500) + "..."
              : result,
        });

        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: result,
        });
      }
    }

    claudeMessages.push({ role: "user", content: toolResults });

    response = await getClient().messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      tools,
      messages: claudeMessages,
    });
  }

  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  return text;
}
