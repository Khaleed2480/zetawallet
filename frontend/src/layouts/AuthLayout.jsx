import { Link, Outlet } from "react-router-dom";
import Logo from "@/components/ui/Logo";

export default function AuthLayout() {
  return (
    <div className="grid min-h-full place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex justify-center"><Logo size={34} /></Link>
        <Outlet />
      </div>
    </div>
  );
}