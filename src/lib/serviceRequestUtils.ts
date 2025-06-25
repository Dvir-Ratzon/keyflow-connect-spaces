// Re-export from statusUtils for backward compatibility
export { 
  getStatusInfo, 
  getPriorityInfo, 
  getCategoryName, 
  formatDate, 
  formatDateTime, 
  getRelativeTime 
} from './statusUtils';

// Keep legacy functions for backward compatibility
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
