import { Routes, Route, Navigate } from "react-router-dom";
import MarketingLayout from "@/layouts/MarketingLayout";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import SafetyLayout from "@/layouts/SafetyLayout";

import LandingPage from "@/pages/landing/LandingPage";
import OnboardingPage from "@/pages/onboarding/OnboardingPage";
import CreateWalletPage from "@/pages/onboarding/CreateWalletPage";
import ImportWalletPage from "@/pages/onboarding/ImportWalletPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import AssetsPage from "@/pages/assets/AssetsPage";
import AssistantPage from "@/pages/assistant/AssistantPage";
import SendPage from "@/pages/send/SendPage";
import ReceivePage from "@/pages/receive/ReceivePage";
import SwapPage from "@/pages/swap/SwapPage";
import TransactionsPage from "@/pages/transactions/TransactionsPage";
import ApprovalsPage from "@/pages/approvals/ApprovalsPage";
import SecurityPage from "@/pages/security/SecurityPage";
import LearnPage from "@/pages/learn/LearnPage";
import NotificationsPage from "@/pages/notifications/NotificationsPage";
import SettingsPage from "@/pages/settings/SettingsPage";
import AppsPage from "@/pages/apps/AppsPage";
import AiSpendingPage from "@/pages/ai-spending/AiSpendingPage";
import GuardPage from "@/pages/guard/GuardPage";
import SiteRequestPage from "@/pages/connect/SiteRequestPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MarketingLayout />}>
        <Route path="/" element={<LandingPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/onboarding/create" element={<CreateWalletPage />} />
        <Route path="/onboarding/import" element={<ImportWalletPage />} />
      </Route>

      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="assets" element={<AssetsPage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="send" element={<SendPage />} />
        <Route path="receive" element={<ReceivePage />} />
        <Route path="swap" element={<SwapPage />} />
        <Route path="apps" element={<AppsPage />} />
        <Route path="ai-spending" element={<AiSpendingPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route element={<SafetyLayout />}>
          <Route path="security" element={<SecurityPage />} />
          <Route path="guard" element={<GuardPage />} />
          <Route path="approvals" element={<ApprovalsPage />} />
        </Route>
        <Route path="learn" element={<LearnPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="/request/:id" element={<SiteRequestPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}