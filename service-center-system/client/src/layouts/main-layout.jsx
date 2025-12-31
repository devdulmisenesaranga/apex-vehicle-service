import { useEffect } from "react";
import { AppSidebar } from "../components/app-sidebar";
import { SidebarInset, SidebarProvider } from "../components/ui/sidebar";
import { Header } from "./header";

export function MainLayout({ children, title }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F11") {
        e.preventDefault();
        document.documentElement.requestFullscreen();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Header title={title} />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0 mt-5">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
