import { useEffect, useRef } from "react";

const TOOL_LABELS = {
  get_instructions: "Reading instructions",
  get_supported_chains: "Looking up chains",
  search_tokens: "Searching tokens",
  create_tx: "Getting swap quote",
  get_trade_dapp_url: "Generating swap link",
};

function inline(str) {
  return str
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>'
    );
}

function renderMarkdown(text) {
  const blocks = text.trim().replace(/\n{3,}/g, "\n\n").split(/\n\n/);

  return blocks
    .map((block) => {
      const lines = block.split("\n").filter((l) => l.trim());
      if (!lines.length) return "";

      if (lines.every((l) => /^[-*] /.test(l))) {
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^[-*] /, ""))}</li>`).join("")}</ul>`;
      }

      if (lines.every((l) => /^\d+\. /.test(l))) {
        return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`;
      }

      return `<p>${lines.map((l) => inline(l)).join("<br>")}</p>`;
    })
    .filter(Boolean)
    .join("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

export default function ChatMessages({ messages, toolSteps, thinking }) {
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, toolSteps, thinking]);

  return (
    <main className="chat-scroll flex-1 overflow-y-auto p-6 max-sm:p-4 flex flex-col gap-5 scroll-smooth" ref={chatRef}>
      {messages.length === 0 && !thinking && toolSteps.length === 0 ? null : (
        <>
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex flex-col max-w-[85%] max-sm:max-w-[92%] animate-fade-in ${
                msg.role === "user" ? "self-end" : "self-start"
              }`}
            >
              {msg.role === "user" ? (
                <div
                  className="px-[18px] py-3.5 rounded-2xl text-sm leading-[1.7] break-words bg-lime text-dark rounded-br font-medium"
                  dangerouslySetInnerHTML={{ __html: escapeHtml(msg.content) }}
                />
              ) : (
                <div
                  className="bubble px-6 py-5 rounded-[20px] text-[15px] leading-[1.65] break-words bg-dark-2 border border-white-custom/[0.06] rounded-bl"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                />
              )}
            </div>
          ))}

          {toolSteps.length > 0 && (
            <div className="flex flex-col gap-1.5 max-w-[85%] animate-fade-in">
              {toolSteps.map((step, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs text-gray-custom py-2 px-3.5 bg-dark-2 rounded-[10px] border border-dark-3" data-tool={step.name}>
                  {step.done ? (
                    <span className="text-green text-sm shrink-0">&#10003;</span>
                  ) : (
                    <div className="size-3.5 border-2 border-dark-4 border-t-lime rounded-full animate-spin shrink-0" />
                  )}
                  <span className="text-gray-light font-medium">
                    {TOOL_LABELS[step.name] || step.name}
                  </span>
                </div>
              ))}
            </div>
          )}

          {thinking && (
            <div className="flex items-center gap-2.5 text-[13px] text-gray-custom py-2 animate-fade-in">
              <div className="size-3.5 border-2 border-dark-4 border-t-lime rounded-full animate-spin shrink-0" />
              Thinking
              <span>
                <span className="animate-blink opacity-20">.</span>
                <span className="animate-blink opacity-20" style={{ animationDelay: "0.2s" }}>.</span>
                <span className="animate-blink opacity-20" style={{ animationDelay: "0.4s" }}>.</span>
              </span>
            </div>
          )}
        </>
      )}
    </main>
  );
}
