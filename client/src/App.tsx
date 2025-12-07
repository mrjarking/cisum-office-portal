import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import Shop from "./pages/Shop";
import Orders from "./pages/Orders";
import QuickLinksAdmin from "./pages/QuickLinksAdmin";
import SocialMediaAdmin from "./pages/SocialMediaAdmin";
import AppDownloadsAdmin from "./pages/AppDownloadsAdmin";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/admin"} component={Admin} />
      <Route path={"/admin/quicklinks"} component={QuickLinksAdmin} />
      <Route path={"/admin/socialmedia"} component={SocialMediaAdmin} />
      <Route path={"/admin/appdownloads"} component={AppDownloadsAdmin} />
      <Route path={"/shop"} component={Shop} />
      <Route path={"/orders"} component={Orders} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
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
