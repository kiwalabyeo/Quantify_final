import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { AppProvider } from "./components/store";
import { useAppState } from "./components/store";
import { Toaster } from "sonner";
import { Landing } from "./components/Landing";
import { SignIn } from "./components/SignIn";
import { ForgotPassword } from "./components/ForgotPassword";
import { ResetPassword } from "./components/ResetPassword";
import { Onboarding } from "./components/Onboarding";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { DataEntry } from "./components/DataEntry";
import { Emissions } from "./components/Emissions";
import { AIInsights } from "./components/AIInsights";
import { Forecasting } from "./components/Forecasting";
import { Reports } from "./components/Reports";
import { CarbonCredits } from "./components/CarbonCredits";
import { Settings } from "./components/Settings";

function RootLayout() {
  return (
    <AppProvider>
      <Toaster position="top-right" richColors closeButton />
      <Outlet />
    </AppProvider>
  );
}

function RequireAuth() {
  const { isAuthenticated, authLoading, dataLoading, onboarded } = useAppState();
  // Show spinner while auth resolves, or while we're waiting to confirm onboarded status
  if (authLoading || (isAuthenticated && !onboarded && dataLoading)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/signin" replace />;
  if (!onboarded) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: Landing },
      { path: "signin", Component: SignIn },
      { path: "forgot-password", Component: ForgotPassword },
      { path: "reset-password", Component: ResetPassword },
      { path: "onboarding", Component: Onboarding },
      {
        path: "dashboard",
        Component: RequireAuth,
        children: [
          {
            Component: Layout,
            children: [
              { index: true, Component: Dashboard },
              { path: "data-entry", Component: DataEntry },
              { path: "emissions", Component: Emissions },
              { path: "ai-insights", Component: AIInsights },
              { path: "forecasting", Component: Forecasting },
              { path: "reports", Component: Reports },
              { path: "carbon-credits", Component: CarbonCredits },
              { path: "settings", Component: Settings },
            ],
          },
        ],
      },
      // Redirect old routes
      { path: "settings", element: <Navigate to="/dashboard/settings" replace /> },
      { path: "data-entry", element: <Navigate to="/dashboard/data-entry" replace /> },
      { path: "emissions", element: <Navigate to="/dashboard/emissions" replace /> },
      { path: "ai-insights", element: <Navigate to="/dashboard/ai-insights" replace /> },
      { path: "forecasting", element: <Navigate to="/dashboard/forecasting" replace /> },
      { path: "reports", element: <Navigate to="/dashboard/reports" replace /> },
      { path: "carbon-credits", element: <Navigate to="/dashboard/carbon-credits" replace /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);