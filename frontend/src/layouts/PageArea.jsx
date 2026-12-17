import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { isCentered } from "@/lib/nav";
import { cn } from "@/lib/cn";

// The scrolling part of every wallet screen. Each page opens at its top.
export default function PageArea({ className, banner }) {
  const { pathname } = useLocation();
  const area = useRef(null);

  useEffect(() => {
    area.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <main ref={area} className={cn("flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto", className)}>
      {banner}
      <div className={cn("relative flex w-full flex-1 flex-col", isCentered(pathname) && "justify-center")}>
        <div className="page-in w-full">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
