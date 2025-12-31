import "./App.css";
import { Route, Router, Switch } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";

import NotFound from "./pages/not-found";
import AuthPage from "./pages/auth-page";
import { queryClient } from "./lib/queryClient";


// Import all pages manually (static import, safer for bundlers)
import Dashboard from "./pages/dashboard";
import Customer from "./pages/customer-page";
import Invoice from "./pages/invoice-page";
import GRN from "./pages/grn-page";
import Inventory from "./pages/inventory-page";
import Service from "./pages/service-page";
import Employe from "./pages/employe-page";
import Audit from "./pages/audit-page";
import Appointment from "./pages/appointment-page";
import User from "./pages/user-page";
import Profile from "./pages/profile-page";
import NAV_CONFIG from "./config/accessControl";
import AvailabilitySettings from "./pages/availability-settings-page";

const PAGE_COMPONENTS = {
  "/dashboard": Dashboard,
  "/customer": Customer,
  "/invoice": Invoice,
  "/inventory": Inventory,
  "/grn": GRN,
  "/service": Service,
  "/availability": AvailabilitySettings,
  "/employe": Employe,
  "/audit": Audit,
  "/appointment": Appointment,
  "/user": User,
  "/profile": Profile,
};

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={AuthPage} />

      {NAV_CONFIG.map(({ url, allowedRoles }) => (
        <ProtectedRoute
          key={url}
          path={url}
          allowedRoles={allowedRoles}
          component={PAGE_COMPONENTS[url]}
        />
      ))}

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
            <Router>
              <AppRoutes />
            </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
