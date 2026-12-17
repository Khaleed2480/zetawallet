import { Outlet } from "react-router-dom";
import SafetyTabs from "@/components/security/SafetyTabs";

export default function SafetyLayout() {
  return (
    <>
      <SafetyTabs />
      <Outlet />
    </>
  );
}
