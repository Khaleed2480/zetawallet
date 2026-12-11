import ChatPanel from "@/components/ai/ChatPanel";

// PopupLayout's <main> is `relative`, so this fills the whole content area.
export default function PopupAIPage() {
  return (
    <div className="absolute inset-0">
      <ChatPanel className="rounded-none border-0" />
    </div>
  );
}