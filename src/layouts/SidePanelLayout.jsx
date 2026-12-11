import { Outlet } from "react-router-dom";

export default function SidePanelLayout() {
  return (
    <div className="mx-auto flex h-full w-full max-w-[400px] flex-col border-x border-line bg-bg">
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}