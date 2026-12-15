import { Routes, Route, Navigate } from "react-router-dom";
import MarketingLayout from "@/layouts/MarketingLayout";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import PopupLayout from "@/layouts/PopupLayout";
import SidePanelLayout from "@/layouts/SidePanelLayout";

import LandingPage from "@/pages/landing/LandingPage";
import OnboardingPage from "@/pages/onboarding/OnboardingPage";
import CreateWalletPage from "@/pages/onboarding/CreateWalletPage";
import ImportWalletPage from "@/pages/onboarding/ImportWalletPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import AssetsPage from "@/pages/assets/AssetsPage";
import AssistantPage from "@/pages/assistant/AssistantPage";
import SendReceivePage from "@/pages/send-receive/SendReceivePage";
import SwapPage from "@/pages/swap/SwapPage";
import TransactionsPage from "@/pages/transactions/TransactionsPage";
import ApprovalsPage from "@/pages/approvals/ApprovalsPage";
import SecurityPage from "@/pages/security/SecurityPage";
import LearnPage from "@/pages/learn/LearnPage";
import GnoPage from "@/pages/gno/GnoPage";
import NotificationsPage from "@/pages/notifications/NotificationsPage";
import SettingsPage from "@/pages/settings/SettingsPage";

import PopupWalletPage from "@/pages/popup/PopupWalletPage";
import PopupActivityPage from "@/pages/popup/PopupActivityPage";
import PopupSettingsPage from "@/pages/popup/PopupSettingsPage";
import PopupAIPage from "@/surfaces/popup/PopupAIPage";
import SidePanelPage from "@/surfaces/sidepanel/SidePanelPage";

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
        <Route path="send-receive" element={<SendReceivePage />} />
        <Route path="swap" element={<SwapPage />} />
        <Route path="guard" element={<GuardPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="security" element={<SecurityPage />} />
        <Route path="learn" element={<LearnPage />} />
        <Route path="gno" element={<GnoPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="/popup" element={<PopupLayout />}>
        <Route index element={<PopupWalletPage />} />
        <Route path="activity" element={<PopupActivityPage />} />
        <Route path="ai" element={<PopupAIPage />} />
        <Route path="settings" element={<PopupSettingsPage />} />
      </Route>

      <Route path="/sidepanel" element={<SidePanelLayout />}>
        <Route index element={<SidePanelPage />} />
      </Route>

      <Route path="/request/:id" element={<SiteRequestPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}