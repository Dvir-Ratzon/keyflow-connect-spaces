import { 
  Home,
  Building2, 
  Users, 
  Settings,
  Bell, 
  Wrench,
  Palette
} from 'lucide-react';

export const navigationLinks = [
  {
    icon: <Home className="h-5 w-5" />,
    href: "/contractor",
    label: "דף הבית",
  },
  {
    label: "פניות שירות",
    href: "/contractor/service-requests",
    icon: <Wrench className="h-5 w-5" />,
  },
  {
    label: "הודעות",
    href: "/contractor/messages",
    icon: <Bell className="h-5 w-5" />,
  },
  {
    label: "פרויקטים",
    href: "/contractor/projects",
    icon: <Building2 className="h-5 w-5" />,
  },
  {
    label: "דיירים",
    href: "/contractor/tenants",
    icon: <Users className="h-5 w-5" />,
  },
  {
    label: "מיתוג החברה",
    href: "/contractor/branding",
    icon: <Palette className="h-5 w-5" />,
  },
  {
    label: "הגדרות",
    href: "/contractor/settings",
    icon: <Settings className="h-5 w-5" />,
  },
];
