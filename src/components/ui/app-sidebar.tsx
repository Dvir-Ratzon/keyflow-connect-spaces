
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Building2, Users, AlertTriangle, MessageSquare, Settings, LogOut } from "lucide-react";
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
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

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
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();
  const { toast } = useToast();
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

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "התנתקות בוצעה בהצלחה",
        description: "נתראה בפעם הבאה!",
      });
      navigate("/auth");
    } catch (error) {
      toast({
        title: "שגיאה בהתנתקות",
        description: "אנא נסה שנית",
        variant: "destructive",
      });
    }
  };

  return (
    <Sidebar side="right" className="border-l border-sidebar-border">
      <SidebarHeader className="p-4 text-right">
        <div className="flex items-center justify-between">
          <div className="text-right">
            <h2 className="text-lg font-semibold text-sidebar-foreground">
              לוח בקרה
            </h2>
            <p className="text-sm text-sidebar-foreground/70">
              קבלן
            </p>
          </div>
          <SidebarTrigger className="mr-2" />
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
                      className={`${getNavClasses(item.url)} text-right flex-row-reverse justify-start`}
                    >
                      <span className="mr-0 ml-2 text-right">{item.title}</span>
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
        <div className="space-y-4">
          {/* User Info */}
          <div className="text-right">
            <div className="text-sm font-medium text-sidebar-foreground">
              {profile?.full_name || 'קבלן'}
            </div>
            <div className="text-xs text-sidebar-foreground/70">
              {profile?.email}
            </div>
          </div>
          
          <SidebarSeparator />
          
          {/* Logout Button */}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={handleLogout}
                className="text-right flex-row-reverse justify-start hover:bg-destructive/10 hover:text-destructive"
                tooltip="התנתק"
              >
                <span className="mr-0 ml-2 text-right">התנתק</span>
                <LogOut className="h-4 w-4" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
