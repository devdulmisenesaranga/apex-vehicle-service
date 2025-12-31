import { useAuth } from "@/hooks/use-auth";

import { NavMain } from "./nav-main";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "./ui/sidebar";
import { NavUser } from "./nav-user";
import { TeamSwitcher } from "./team-switcher";

import NAV_CONFIG from "@/config/accessControl";
import CONFIG from "@/config";
import { GalleryVerticalEnd } from "lucide-react";



export function AppSidebar(props) {
  const { role } = useAuth();

  const filteredNav = NAV_CONFIG.filter(
    (item) => item.allowedRoles.includes(role)
  );

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher
          teams={[
            {
              name: CONFIG.APP_NAME,
              logo: GalleryVerticalEnd,
              plan: CONFIG.SHOP_TYPE,
            },
          ]}
        />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={filteredNav} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={{ name: "User" }} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
