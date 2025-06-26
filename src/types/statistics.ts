
export interface StatisticsTableData {
  id: string;
  metricType: 'active_projects' | 'active_tenants' | 'monthly_announcements' | 'monthly_service_requests' | 'completed_requests_percentage';
  metricName: string;
  currentValue: number;
  previousValue: number;
  changePercentage: number;
  relatedProject?: string;
  period: 'week' | 'month' | 'year';
  icon: string;
  color: string;
}

export interface StatisticsFilters {
  period: 'week' | 'month' | 'year';
  selectedProject: string | null;
  visibleColumns: string[];
}

export interface StatisticsSort {
  column: string;
  order: 'asc' | 'desc';
}
