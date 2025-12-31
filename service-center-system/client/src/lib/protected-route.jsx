import { useAuth } from "../hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";

export function ProtectedRoute({ path, component: Component, allowedRoles = [] }) {
  const { user, isLoading, role } = useAuth();

  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Route>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/" />
      </Route>
    );
  }

  // Not authorized
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <Route path={path}>
        <div className="text-center mt-20 text-red-600 font-bold">
          ❌ Unauthorized - You don't have permission to access this page.
        </div>
      </Route>
    );
  }

  return <Route path={path} component={Component} />;
}
