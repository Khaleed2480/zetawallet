import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ChatPanel from "@/components/ai/ChatPanel";
import { useChat } from "@/hooks/useChat";

export default function AssistantPage() {
  const { state, pathname } = useLocation();
  const navigate = useNavigate();
  const { send } = useChat();
  const handled = useRef(null);

  useEffect(() => {
    if (state?.prompt && handled.current !== state.prompt) {
      handled.current = state.prompt;
      send(state.prompt);
      navigate(pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  return (
    <div className="mx-auto h-full min-h-[360px] max-w-3xl">
      <ChatPanel />
    </div>
  );
}