
"use client";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Building2, FileText, MessageSquare, Settings, LogOut } from "lucide-react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export function TenantSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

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

  const links = [
    {
      label: "דף הבית",
      href: "/",
      icon: (
        <Home className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "הפרויקטים שלי",
      href: "/my-projects",
      icon: (
        <Building2 className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "הפניות שלי",
      href: "/my-requests",
      icon: (
        <FileText className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "הודעות",
      href: "/messages",
      icon: (
        <MessageSquare className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "הגדרות",
      href: "/settings",
      icon: (
        <Settings className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
  ];

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-10">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mt-8 flex flex-col gap-2">
            {links.map((link, idx) => (
              <SidebarLink key={idx} link={link} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <SidebarLink
            link={{
              label: profile?.full_name || 'דייר',
              href: "#",
              icon: (
                <div className="h-7 w-7 flex-shrink-0 rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center text-white text-sm font-medium">
                  {(profile?.full_name || 'ד').charAt(0)}
                </div>
              ),
            }}
          />
          <SidebarLink
            link={{
              label: "התנתק",
              href: "#",
              icon: (
                <LogOut className="text-red-500 h-5 w-5 flex-shrink-0" />
              ),
              onClick: handleLogout,
            }}
          />
        </div>
      </SidebarBody>
    </Sidebar>
  );
}
