import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Home from "./pages/Home";
import BrandSettings from "./pages/BrandSettings";
import MetaAccounts from "./pages/MetaAccounts";
import ContentIdeas from "./pages/ContentIdeas";
import AIGenerator from "./pages/AIGenerator";
import ScheduleManager from "./pages/ScheduleManager";
import ApprovalQueue from "./pages/ApprovalQueue";
import Analytics from "./pages/Analytics";

function Router() {
  return (
    <Switch>
      <Route path={"/"}>
        <DashboardLayout>
          <Home />
        </DashboardLayout>
      </Route>
      
      <Route path={"/brand-settings"}>
        <DashboardLayout>
          <BrandSettings />
        </DashboardLayout>
      </Route>
      
      <Route path={"/meta-accounts"}>
        <DashboardLayout>
          <MetaAccounts />
        </DashboardLayout>
      </Route>
      
      <Route path={"/content-ideas"}>
        <DashboardLayout>
          <ContentIdeas />
        </DashboardLayout>
      </Route>
      
      <Route path={"/ai-generator"}>
        <DashboardLayout>
          <AIGenerator />
        </DashboardLayout>
      </Route>
      
      <Route path={"/schedule"}>
        <DashboardLayout>
          <ScheduleManager />
        </DashboardLayout>
      </Route>
      
      <Route path={"/approval-queue"}>
        <DashboardLayout>
          <ApprovalQueue />
        </DashboardLayout>
      </Route>
      
      <Route path={"/analytics"}>
        <DashboardLayout>
          <Analytics />
        </DashboardLayout>
      </Route>
      
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
