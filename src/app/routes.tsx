import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { AppProvider } from "./components/store";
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