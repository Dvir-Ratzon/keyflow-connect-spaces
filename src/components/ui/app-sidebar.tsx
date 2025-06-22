
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Building2, Users, AlertTriangle, MessageSquare, Settings } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/useAuth";

// פריטי התפריט
const menuItems = [
  {
    title: "דף הבית",
    url: "/",
    icon: Home,
  },
  {
    title: "פרויקטים",
    url: "/projects",
    icon: Building2,
  },
  {
    title: "דיירים", 
    url: "/tenants",
    icon: Users,
  },
  {
    title: "פניות שירות",
    url: "/service-requests", 
    icon: AlertTriangle,
  },
  {
    title: "הודעות כלליות",
    url: "/announcements",
    icon: MessageSquare,
  },
  {
    title: "הגדרות",
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const { profile } = useAuth();
  const currentPath = location.pathname;

  const isActive = (path: string) => {
    if (path === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(path);
  };

  const getNavClasses = (path: string) => {
    return isActive(path) 
      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
      : "hover:bg-sidebar-accent/50";
  };

  return (
    <Sidebar side="right" className="border-l border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="text-right">
          <h2 className="text-lg font-semibold text-sidebar-foreground">
            לוח בקרה
          </h2>
          <p className="text-sm text-sidebar-foreground/70">
            קבלן
          </p>
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-right">ניווט ראשי</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <Link 
                      to={item.url} 
                      className={`${getNavClasses(item.url)} text-right flex-row-reverse`}
                    >
                      <span className="mr-0 ml-2">{item.title}</span>
                      <item.icon className="h-4 w-4" />
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="text-right">
          <div className="text-sm font-medium text-sidebar-foreground">
            {profile?.full_name || 'קבלן'}
          </div>
          <div className="text-xs text-sidebar-foreground/70">
            {profile?.email}
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
