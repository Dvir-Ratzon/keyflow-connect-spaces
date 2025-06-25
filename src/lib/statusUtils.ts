
export const getStatusInfo = (status: string) => {
  const statusMap = {
    pending: { 
      label: 'ממתין', 
      variant: 'destructive' as const,
      color: 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100',
      bgColor: 'bg-yellow-100 text-yellow-800'
    },
    in_progress: { 
      label: 'בטיפול', 
      variant: 'default' as const,
      color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
      bgColor: 'bg-blue-100 text-blue-800'
    },
    completed: { 
      label: 'הושלם', 
      variant: 'secondary' as const,
      color: 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100',
      bgColor: 'bg-green-100 text-green-800'
    },
    cancelled: { 
      label: 'בוטל', 
      variant: 'secondary' as const,
      color: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
      bgColor: 'bg-red-100 text-red-800'
    },
  };
  return statusMap[status as keyof typeof statusMap] || { 
    label: status, 
    variant: 'secondary' as const,
    color: 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
    bgColor: 'bg-gray-100 text-gray-800'
  };
};

export const getPriorityInfo = (priority: string) => {
  const priorityMap = {
    low: { 
      label: 'נמוכה', 
      variant: 'secondary' as const,
      color: 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
      bgColor: 'bg-gray-100 text-gray-800'
    },
    medium: { 
      label: 'בינונית', 
      variant: 'default' as const,
      color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
      bgColor: 'bg-blue-100 text-blue-800'
    },
    high: { 
      label: 'גבוהה', 
      variant: 'destructive' as const,
      color: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
      bgColor: 'bg-yellow-100 text-yellow-800'
    },
    urgent: { 
      label: 'דחופה', 
      variant: 'destructive' as const,
      color: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
      bgColor: 'bg-red-100 text-red-800'
    },
  };
  return priorityMap[priority as keyof typeof priorityMap] || { 
    label: priority, 
    variant: 'secondary' as const,
    color: 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
    bgColor: 'bg-gray-100 text-gray-800'
  };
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

// Status text functions for backward compatibility and filters
export const getStatusText = (status: string) => getStatusInfo(status).label;
export const getPriorityText = (priority: string) => getPriorityInfo(priority).label;

// Badge functions for consistent styling
export const getStatusBadge = (status: string) => getStatusInfo(status);
export const getPriorityBadge = (priority: string) => getPriorityInfo(priority);

// Date formatting functions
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

// Status icon helper for consistent icons across components
export const getStatusIcon = (status: string) => {
  switch (status) {
    case 'pending':
      return 'Hourglass';
    case 'in_progress':
      return 'CircleDot';
    case 'completed':
      return 'Check';
    case 'cancelled':
      return 'Ban';
    default:
      return 'Info';
  }
};
