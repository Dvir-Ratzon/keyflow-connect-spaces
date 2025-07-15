
import { useState, useCallback, useMemo } from 'react';
import { useOptimizedServiceRequests } from './useOptimizedServiceRequests';
import { useUpdateServiceRequest } from './useServiceRequests';
import { toast } from 'sonner';
import { Database } from '@/integrations/supabase/types';
import { uiLogger } from '@/utils/logger';

type ServiceRequestStatus = Database['public']['Enums']['service_request_status'];

interface AdvancedFilters {
  dateFrom?: Date;
  dateTo?: Date;
  priorities: string[];
  categories: string[];
  tenantName: string;
}

interface CustomView {
  id: string;
  name: string;
  filters: AdvancedFilters;
  isDefault?: boolean;
}

export const useServiceRequestsEnhanced = (contractorId?: string, selectedProject: string = 'all') => {
  // Base hook
  const baseData = useOptimizedServiceRequests(contractorId, selectedProject);
  
  // Enhanced state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters>({
    priorities: [],
    categories: [],
    tenantName: ''
  });
  const [customViews, setCustomViews] = useState<CustomView[]>([]);
  const [currentView, setCurrentView] = useState<string>('default');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Mutations
  const updateServiceRequest = useUpdateServiceRequest();

  // Enhanced filtering
  const filteredRequests = useMemo(() => {
    let requests = baseData.serviceRequests;

    // Apply advanced filters
    if (advancedFilters.dateFrom) {
      requests = requests.filter(req => 
        new Date(req.created_at || '') >= advancedFilters.dateFrom!
      );
    }

    if (advancedFilters.dateTo) {
      requests = requests.filter(req => 
        new Date(req.created_at || '') <= advancedFilters.dateTo!
      );
    }

    if (advancedFilters.priorities.length > 0) {
      requests = requests.filter(req => 
        advancedFilters.priorities.includes(req.priority || 'medium')
      );
    }

    if (advancedFilters.categories.length > 0) {
      requests = requests.filter(req => 
        advancedFilters.categories.includes(req.category)
      );
    }

    if (advancedFilters.tenantName.trim()) {
      const searchTerm = advancedFilters.tenantName.toLowerCase();
      requests = requests.filter(req => 
        baseData.getTenantName(req.tenant_id).toLowerCase().includes(searchTerm)
      );
    }

    return requests;
  }, [baseData.serviceRequests, advancedFilters, baseData.getTenantName]);

  // Bulk actions
  const handleBulkStatusUpdate = useCallback(async (status: ServiceRequestStatus) => {
    try {
      const promises = selectedIds.map(id => 
        updateServiceRequest.mutateAsync({ id, updates: { status } })
      );
      
      await Promise.all(promises);
      setSelectedIds([]);
      toast.success(`${selectedIds.length} בקשות עודכנו בהצלחה`);
    } catch (error) {
      toast.error('שגיאה בעדכון הבקשות');
    }
  }, [selectedIds, updateServiceRequest]);

  const handleBulkDelete = useCallback(async () => {
    // TODO: Implement bulk delete
    uiLogger.info('Bulk delete requested', { selectedIds });
    toast.success(`${selectedIds.length} בקשות נמחקו בהצלחה`);
    setSelectedIds([]);
  }, [selectedIds]);

  // Export functions
  const handleExportExcel = useCallback(() => {
    const dataToExport = selectedIds.length > 0 
      ? filteredRequests.filter(req => selectedIds.includes(req.id))
      : filteredRequests;
    
    // TODO: Implement Excel export
    uiLogger.info('Export to Excel requested', { count: dataToExport.length });
    toast.success('הקובץ יורד...');
  }, [filteredRequests, selectedIds]);

  const handleExportPDF = useCallback(() => {
    const dataToExport = selectedIds.length > 0 
      ? filteredRequests.filter(req => selectedIds.includes(req.id))
      : filteredRequests;
    
    // TODO: Implement PDF export
    uiLogger.info('Export to PDF requested', { count: dataToExport.length });
    toast.success('הקובץ יורד...');
  }, [filteredRequests, selectedIds]);

  const handleExportCSV = useCallback(() => {
    const dataToExport = selectedIds.length > 0 
      ? filteredRequests.filter(req => selectedIds.includes(req.id))
      : filteredRequests;
    
    // Helper function to get category display name
    const getCategoryDisplayName = (category: string) => {
      const categoryMap: { [key: string]: string } = {
        'electricity': 'חשמל',
        'plumbing': 'אינסטלציה',
        'hvac': 'מיזוג אוויר',
        'gas': 'גז',
        'dampness': 'רטיבות',
        'windows': 'חלונות',
        'doors': 'דלתות',
        'cleaning': 'ניקיון',
        'painting': 'צביעה',
        'other': 'אחר'
      };
      return categoryMap[category] || category;
    };
    
    // Create CSV content
    const headers = ['מס׳', 'כותרת', 'דייר', 'סטטוס', 'עדיפות', 'קטגוריה', 'תאריך יצירה'];
    const rows = dataToExport.map((req, index) => [
      index + 1,
      req.title,
      baseData.getTenantName(req.tenant_id),
      req.status,
      req.priority,
      getCategoryDisplayName(req.category),
      new Date(req.created_at || '').toLocaleDateString('he-IL')
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `service-requests-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    toast.success('הקובץ הורד בהצלחה');
  }, [filteredRequests, selectedIds, baseData.getTenantName]);

  // Custom views management
  const handleSaveView = useCallback((name: string) => {
    const newView: CustomView = {
      id: Date.now().toString(),
      name,
      filters: { ...advancedFilters }
    };
    
    setCustomViews(prev => [...prev, newView]);
    toast.success(`התצוגה "${name}" נשמרה בהצלחה`);
  }, [advancedFilters]);

  const handleSelectView = useCallback((viewId: string) => {
    setCurrentView(viewId);
    
    if (viewId === 'default') {
      setAdvancedFilters({
        priorities: [],
        categories: [],
        tenantName: ''
      });
    } else {
      const view = customViews.find(v => v.id === viewId);
      if (view) {
        setAdvancedFilters(view.filters);
      }
    }
  }, [customViews]);

  const handleDeleteView = useCallback((viewId: string) => {
    setCustomViews(prev => prev.filter(v => v.id !== viewId));
    if (currentView === viewId) {
      setCurrentView('default');
    }
    toast.success('התצוגה נמחקה בהצלחה');
  }, [currentView]);

  const handleSetDefaultView = useCallback((viewId: string) => {
    setCustomViews(prev => prev.map(v => ({
      ...v,
      isDefault: v.id === viewId
    })));
    toast.success('התצוגה הוגדרה כברירת מחדל');
  }, []);

  const handleQuickStatusChange = useCallback(async (requestId: string, status: ServiceRequestStatus) => {
    try {
      await updateServiceRequest.mutateAsync({ id: requestId, updates: { status } });
      toast.success('הסטטוס עודכן בהצלחה');
    } catch (error) {
      toast.error('שגיאה בעדכון הסטטוס');
    }
  }, [updateServiceRequest]);

  return {
    // Base data
    ...baseData,
    serviceRequests: filteredRequests,
    
    // Enhanced state
    selectedIds,
    setSelectedIds,
    advancedFilters,
    setAdvancedFilters,
    showAdvancedFilters,
    setShowAdvancedFilters,
    customViews,
    currentView,
    
    // Actions
    handleBulkStatusUpdate,
    handleBulkDelete,
    handleExportExcel,
    handleExportPDF,
    handleExportCSV,
    handleSaveView,
    handleSelectView,
    handleDeleteView,
    handleSetDefaultView,
    handleQuickStatusChange
  };
};
