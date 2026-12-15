import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useTokens } from "@/hooks/useWalletData";
import { sendMessage } from "@/services/ai/aiClient";
import { answerLocally } from "@/services/ai/intents";

const ChatContext = createContext(null);

const uid = () => crypto.randomUUID();
const makeConversation = () => ({ id: uid(), title: "New chat", messages: [] });

export function ChatProvider({ children }) {
  const { address, network } = useWallet();
  const tokens = useTokens();
  const [conversations, setConversations] = useState(() => [makeConversation()]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(false);

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];

  const addMessage = (convId, message, newTitle) =>
    setConversations((cs) =>
      cs.map((c) =>
        c.id === convId
          ? { ...c, title: newTitle ?? c.title, messages: [...c.messages, message] }
          : c
      )
    );

  const send = useCallback(
    async (text) => {
      const clean = text.trim();
      if (!clean || loading) return;
      const convId = active.id;
      const history = active.messages;

      addMessage(convId, { id: uid(), role: "user", text: clean }, history.length === 0 ? clean.slice(0, 40) : null);
      setLoading(true);

      try {
        const context = {
          address,
          network: network.name,
          tokens: (tokens.data ?? []).map((t) => ({
            symbol: t.symbol,
            network: t.network,
            balance: t.balance,
            price: t.price ?? null,
          })),
        };
        const reply = (await answerLocally(clean, { network, address })) ?? (await sendMessage({ message: clean, history, context }));
        addMessage(convId, { id: uid(), role: "ai", ...reply });
      } catch (e) {
        console.error("AI request failed:", e);
        addMessage(convId, {
          id: uid(),
          role: "ai",
          error: true,
          retryText: clean,
          text: e?.status === 429
            ? "The AI is busy. Wait a few seconds and try again."
            : "I couldn't get an answer just now. Please try again.",
        });
      } finally {
        setLoading(false);
      }
    },
    [active, loading, address, network, tokens.data]
  );

  const newChat = useCallback(() => {
    const c = makeConversation();
    setConversations((cs) => [c, ...cs]);
    setActiveId(c.id);
  }, []);

  const value = useMemo(
    () => ({ conversations, active, setActiveId, newChat, send, loading, address }),
    [conversations, active, newChat, send, loading, address]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used inside <ChatProvider>");
  return ctx;
}