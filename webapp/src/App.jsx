import { useState, useCallback } from "react";
import Header from "./components/Header.jsx";
import Welcome from "./components/Welcome.jsx";
import ChatMessages from "./components/ChatMessages.jsx";
import ChatInput from "./components/ChatInput.jsx";
import { sendMessage } from "./api.js";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [toolSteps, setToolSteps] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);

  const handleSend = useCallback(
    async (text) => {
      if (loading) return;

      setShowWelcome(false);
      setLoading(true);
      setThinking(true);
      setToolSteps([]);

      const userMsg = { role: "user", content: text };
      const newHistory = [...messages, userMsg];
      setMessages(newHistory);

      try {
        await sendMessage(newHistory, (event) => {
          if (event.type === "tool_call") {
            setThinking(false);
            setToolSteps((prev) => [...prev, { name: event.name, done: false }]);
          }

          if (event.type === "tool_result") {
            setToolSteps((prev) =>
              prev.map((s, i) =>
                i === prev.length - 1 ? { ...s, done: true } : s
              )
            );
          }

          if (event.type === "response") {
            setThinking(false);
            setToolSteps([]);
            setMessages((prev) => [
              ...prev,
              { role: "assistant", content: event.content },
            ]);
          }

          if (event.type === "error") {
            setThinking(false);
            setToolSteps([]);
            setMessages((prev) => [
              ...prev,
              {
                role: "assistant",
                content: "Something went wrong: " + event.content,
              },
            ]);
          }
        });
      } catch {
        setThinking(false);
        setToolSteps([]);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Connection error. Make sure the server is running.",
          },
        ]);
      }

      setLoading(false);
    },
    [messages, loading]
  );

  return (
    <div className="flex flex-col h-dvh max-w-[780px] mx-auto antialiased lg:h-[calc(100dvh-6rem)] lg:my-12 lg:rounded-2xl lg:border lg:border-dark-3 lg:shadow-2xl lg:shadow-black/40 lg:overflow-hidden">
      <Header />
      {showWelcome && messages.length === 0 ? (
        <main className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 scroll-smooth">
          <Welcome />
        </main>
      ) : (
        <ChatMessages
          messages={messages}
          toolSteps={toolSteps}
          thinking={thinking}
        />
      )}
      <ChatInput onSend={handleSend} disabled={loading} />
    </div>
  );
}
