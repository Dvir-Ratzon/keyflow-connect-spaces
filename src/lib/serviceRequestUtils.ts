
export const getStatusInfo = (status: string) => {
  switch (status) {
    case "pending":
      return { label: "בהמתנה", color: "bg-yellow-100 text-yellow-800" };
    case "in_progress":
      return { label: "בטיפול", color: "bg-blue-100 text-blue-800" };
    case "completed":
      return { label: "הושלם", color: "bg-green-100 text-green-800" };
    case "cancelled":
      return { label: "בוטל", color: "bg-red-100 text-red-800" };
    default:
      return { label: status, color: "bg-gray-100 text-gray-800" };
  }
};

export const getCategoryName = (category: string) => {
  const categories: Record<string, string> = {
    "electricity": "חשמל",
    "plumbing": "אינסטלציה",
    "hvac": "מיזוג אוויר",
    "gas": "גז",
    "dampness": "רטיבות",
    "windows": "חלונות",
    "doors": "דלתות",
    "cleaning": "ניקיון",
    "painting": "צביעה",
    "other": "אחר"
  };
  return categories[category] || category;
};

export const getPriorityName = (priority: string) => {
  const priorities: Record<string, string> = {
    "low": "נמוכה",
    "medium": "בינונית",
    "high": "גבוהה",
    "urgent": "דחופה"
  };
  return priorities[priority] || priority;
};

export const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "low": return "bg-gray-100 text-gray-800";
    case "medium": return "bg-blue-100 text-blue-800";
    case "high": return "bg-yellow-100 text-yellow-800";
    case "urgent": return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("he-IL", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Jerusalem"
  }).format(date);
};

export const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("he-IL", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jerusalem"
  }).format(date);
};

export const getRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) return "כרגע";
  if (diffInMinutes < 60) return `לפני ${diffInMinutes} דקות`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `לפני ${diffInHours} שעות`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `לפני ${diffInDays} ימים`;
  
  return formatDate(dateString);
};
