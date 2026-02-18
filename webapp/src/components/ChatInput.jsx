import { useState, useRef, useEffect } from "react";

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    setText("");
    onSend(trimmed);
  }

  return (
    <footer className="px-6 max-sm:px-4 pt-4 pb-6 max-sm:pb-4 border-t border-dark-3">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-2 bg-dark-2 border border-dark-3 rounded-[14px] pt-1 pr-1 pb-1 pl-[18px] transition-colors focus-within:border-lime focus-within:ring-1 focus-within:ring-lime-dim">
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Which swap would you love to do today?"
            autoComplete="off"
            className="flex-1 bg-transparent border-none outline-none text-white-custom text-sm font-[inherit] py-2.5 placeholder:text-gray-custom"
          />
          <button
            type="submit"
            disabled={disabled}
            className="bg-lime border-none text-dark size-[42px] rounded-[10px] cursor-pointer flex items-center justify-center transition-all shrink-0 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </form>
      <p className="text-center text-[11px] text-gray-custom mt-2.5 opacity-50">
        Built by <a href="https://x.com/marinonchain" target="_blank" rel="noopener" className="text-gray-light no-underline hover:text-lime">@marinonchain</a> &middot; Powered by deBridge MCP &amp; Claude AI
      </p>
    </footer>
  );
}
