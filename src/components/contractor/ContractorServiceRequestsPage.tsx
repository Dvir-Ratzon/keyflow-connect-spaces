import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useServiceRequests, useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  Eye,
  FileText,
  CalendarDays,
  User,
  MessageSquare,
  Tag,
  Hash,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Info,
  Check,
  CircleDot,
  Hourglass,
  Ban,
  ClipboardList,
  Trash2,
  Send,
  Clock
} from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { getStatusInfo, getPriorityInfo, getCategoryName, formatDate } from '@/lib/statusUtils';
import { toast } from 'sonner';
import ServiceRequestFilters from './service-requests/ServiceRequestFilters';
import ServiceRequestStats from './service-requests/ServiceRequestStats';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();
  const { data: serviceRequests = [], isLoading } = useServiceRequests(profile?.id);
  const updateRequestMutation = useUpdateServiceRequest();

  // State for filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [requestsPerPage] = useState(10);
  const [isRequestDetailsModalOpen, setIsRequestDetailsModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [isNewRequestModalOpen, setIsNewRequestModalOpen] = useState(false);
  const [newRequestForm, setNewRequestForm] = useState({
    tenantName: '',
    apartmentNumber: '',
    subject: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    contactEmail: '',
    contactPhone: ''
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Hourglass className="w-4 h-4" />;
      case 'in_progress':
        return <CircleDot className="w-4 h-4" />;
      case 'completed':
        return <Check className="w-4 h-4" />;
      case 'cancelled':
        return <Ban className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  // Filter requests
  const filteredRequests = serviceRequests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'all' || request.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  }).sort((a, b) => {
    const dateA = new Date(a.created_at || '').getTime();
    const dateB = new Date(b.created_at || '').getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  // Pagination
  const indexOfLastRequest = currentPage * requestsPerPage;
  const indexOfFirstRequest = indexOfLastRequest - requestsPerPage;
  const currentRequests = filteredRequests.slice(indexOfFirstRequest, indexOfLastRequest);
  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  // Calculate stats
  const stats = {
    total: serviceRequests.length,
    pending: serviceRequests.filter(r => r.status === 'pending').length,
    in_progress: serviceRequests.filter(r => r.status === 'in_progress').length,
    completed: serviceRequests.filter(r => r.status === 'completed').length
  };

  // Handle view details
  const handleViewRequestDetails = (request: ServiceRequest) => {
    setSelectedRequest(request);
    setIsRequestDetailsModalOpen(true);
  };

  // Handle new request submit
  const handleNewRequestSubmit = () => {
    console.log('שליחת בקשה חדשה:', newRequestForm);
    setNewRequestForm({
      tenantName: '',
      apartmentNumber: '',
      subject: '',
      description: '',
      priority: 'medium',
      contactEmail: '',
      contactPhone: ''
    });
    setIsNewRequestModalOpen(false);
    toast.success('הבקשה נוצרה בהצלחה');
  };

  return (
    <LoadingOverlay isLoading={isLoading} message="טוען פניות...">
      <div className="space-y-6" dir="rtl">
        {/* Header */}
        <Card className="p-6 bg-background border border-border shadow-lg rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-foreground text-right flex items-center gap-3">
              <ClipboardList className="w-7 h-7 text-blue-600" />
              ניהול בקשות שירות
            </h2>
            <Dialog open={isNewRequestModalOpen} onOpenChange={setIsNewRequestModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 px-5 py-2 h-11 text-sm font-medium rounded-xl">
                  <Plus className="w-4 h-4 ml-2" />
                  בקשה חדשה
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-8" dir="rtl" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                <DialogHeader className="border-b border-border pb-6 mb-6 mt-4">
                  <DialogTitle className="text-3xl font-bold text-foreground text-right flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-white" />
                    </div>
                    יצירת בקשת שירות חדשה
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground text-right mt-2 text-lg">
                    מלא את הפרטים ליצירת בקשת שירות חדשה עבור דייר.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="tenantName" className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                        <User className="w-4 h-4" />
                        שם דייר
                      </Label>
                      <Input
                        id="tenantName"
                        value={newRequestForm.tenantName}
                        onChange={(e) => setNewRequestForm(prev => ({ ...prev, tenantName: e.target.value }))}
                        placeholder="שם מלא של הדייר"
                        className="text-right h-12 text-lg border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg"
                        dir="rtl"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="apartmentNumber" className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                        <Hash className="w-4 h-4" />
                        מספר דירה
                      </Label>
                      <Input
                        id="apartmentNumber"
                        value={newRequestForm.apartmentNumber}
                        onChange={(e) => setNewRequestForm(prev => ({ ...prev, apartmentNumber: e.target.value }))}
                        placeholder="לדוגמה: דירה 12"
                        className="text-right h-12 text-lg border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg"
                        dir="rtl"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="subject" className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      נושא הבקשה
                    </Label>
                    <Input
                      id="subject"
                      value={newRequestForm.subject}
                      onChange={(e) => setNewRequestForm(prev => ({ ...prev, subject: e.target.value }))}
                      placeholder="כותרת קצרה לבקשה"
                      className="text-right h-12 text-lg border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg"
                      dir="rtl"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="description" className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      תיאור מפורט
                    </Label>
                    <Textarea
                      id="description"
                      value={newRequestForm.description}
                      onChange={(e) => setNewRequestForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="תיאור מפורט של הבעיה או הבקשה..."
                      className="min-h-32 text-right resize-none text-lg border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg leading-relaxed"
                      dir="rtl"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        עדיפות
                      </Label>
                      <Select
                        value={newRequestForm.priority}
                        onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') =>
                          setNewRequestForm(prev => ({ ...prev, priority: value }))
                        }
                      >
                        <SelectTrigger className="text-right h-12 text-lg border-border focus:border-blue-500 rounded-lg" dir="rtl">
                          <SelectValue placeholder="בחר עדיפות..." />
                        </SelectTrigger>
                        <SelectContent dir="rtl" className="text-right">
                          <SelectItem value="urgent" className="text-right">דחוף</SelectItem>
                          <SelectItem value="high" className="text-right">גבוה</SelectItem>
                          <SelectItem value="medium" className="text-right">בינוני</SelectItem>
                          <SelectItem value="low" className="text-right">נמוך</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="contactEmail" className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        אימייל ליצירת קשר (אופציונלי)
                      </Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={newRequestForm.contactEmail}
                        onChange={(e) => setNewRequestForm(prev => ({ ...prev, contactEmail: e.target.value }))}
                        placeholder="example@domain.com"
                        className="text-right h-12 text-lg border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg"
                        dir="rtl"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="contactPhone" className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      טלפון ליצירת קשר (אופציונלי)
                    </Label>
                    <Input
                      id="contactPhone"
                      type="tel"
                      value={newRequestForm.contactPhone}
                      onChange={(e) => setNewRequestForm(prev => ({ ...prev, contactPhone: e.target.value }))}
                      placeholder="05X-XXXXXXX"
                      className="text-right h-12 text-lg border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg"
                      dir="rtl"
                    />
                  </div>
                </div>

                <DialogFooter className="flex gap-4 pt-6 border-t border-border mt-8">
                  <Button
                    onClick={handleNewRequestSubmit}
                    disabled={!newRequestForm.tenantName.trim() || !newRequestForm.apartmentNumber.trim() || !newRequestForm.subject.trim() || !newRequestForm.description.trim()}
                    className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-lg font-medium rounded-lg"
                  >
                    <Send className="w-5 h-5 ml-2" />
                    צור בקשה
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsNewRequestModalOpen(false)}
                    className="px-8 h-12 border-border text-muted-foreground hover:bg-muted hover:border-border transition-all duration-200 text-lg rounded-lg"
                  >
                    <X className="w-5 h-5 ml-2" />
                    ביטול
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats Cards */}
          <ServiceRequestStats
            total={stats.total}
            pending={stats.pending}
            in_progress={stats.in_progress}
            completed={stats.completed}
          />

          {/* Filters */}
          <ServiceRequestFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            priorityFilter={priorityFilter}
            setPriorityFilter={setPriorityFilter}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
          />

          {/* Modern Table */}
          <div className="bg-white rounded-2xl border border-border shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-border">
              <div className="grid grid-cols-12 gap-6 p-4 text-right">
                <div className="col-span-1 text-sm font-bold text-foreground text-center">מס׳</div>
                <div className="col-span-3 text-sm font-bold text-foreground text-right">כותרת ותיאור</div>
                <div className="col-span-1 text-sm font-bold text-foreground text-center">קטגוריה</div>
                <div className="col-span-1 text-sm font-bold text-foreground text-center">סטטוס</div>
                <div className="col-span-1 text-sm font-bold text-foreground text-center">עדיפות</div>
                <div className="col-span-2 text-sm font-bold text-foreground text-center">תאריך</div>
                <div className="col-span-3 text-sm font-bold text-foreground text-center">פעולות</div>
              </div>
            </div>

            <div className="divide-y divide-border">
              {currentRequests.length > 0 ? (
                currentRequests.map((request, index) => (
                  <div key={request.id} className="grid grid-cols-12 gap-6 p-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-300 cursor-pointer">
                    <div className="col-span-1 flex items-center justify-center">
                      <span className="text-sm font-medium text-muted-foreground">
                        {(currentPage - 1) * requestsPerPage + index + 1}
                      </span>
                    </div>

                    <div className="col-span-3 flex items-center">
                      <div className="text-right w-full">
                        <p className="text-sm font-semibold text-foreground line-clamp-1 text-right">{request.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1 text-right">
                          {request.description || 'אין תיאור נוסף'}
                        </p>
                      </div>
                    </div>

                    <div className="col-span-1 flex items-center justify-center">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded-md font-medium">
                        {getCategoryName(request.category)}
                      </span>
                    </div>

                    <div className="col-span-1 flex items-center justify-center">
                      <div className="flex justify-end" dir="rtl">
                        <Select
                          value={request.status || 'pending'}
                          onValueChange={(value) =>
                            updateRequestMutation.mutate({
                              id: request.id,
                              updates: { status: value as any }
                            })
                          }
                          disabled={updateRequestMutation.isPending}
                          dir="rtl"
                        >
                          <SelectTrigger className="w-32 text-right" dir="rtl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="text-right" align="end" dir="rtl">
                            <SelectItem value="pending" className="text-right justify-end" dir="rtl">ממתין</SelectItem>
                            <SelectItem value="in_progress" className="text-right justify-end" dir="rtl">בטיפול</SelectItem>
                            <SelectItem value="completed" className="text-right justify-end" dir="rtl">הושלם</SelectItem>
                            <SelectItem value="cancelled" className="text-right justify-end" dir="rtl">בוטל</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="col-span-1 flex items-center justify-center">
                      <div className="flex justify-end" dir="rtl">
                        <Select
                          value={request.priority || 'medium'}
                          onValueChange={(value) =>
                            updateRequestMutation.mutate({
                              id: request.id,
                              updates: { priority: value as any }
                            })
                          }
                          disabled={updateRequestMutation.isPending}
                          dir="rtl"
                        >
                          <SelectTrigger className="w-24 text-right" dir="rtl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="text-right" align="end" dir="rtl">
                            <SelectItem value="urgent" className="text-right justify-end" dir="rtl">דחוף</SelectItem>
                            <SelectItem value="high" className="text-right justify-end" dir="rtl">גבוה</SelectItem>
                            <SelectItem value="medium" className="text-right justify-end" dir="rtl">בינוני</SelectItem>
                            <SelectItem value="low" className="text-right justify-end" dir="rtl">נמוך</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="col-span-2 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground">
                          {formatDate(request.created_at || '')}
                        </p>
                      </div>
                    </div>

                    <div className="col-span-3 flex items-center justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs rounded-lg border-border text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                        onClick={(e) => { e.stopPropagation(); handleViewRequestDetails(request); }}
                      >
                        <Eye className="w-3 h-3 ml-1" />
                        צפה
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs rounded-lg border-border text-red-600 hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                      >
                        <Trash2 className="w-3 h-3 ml-1" />
                        מחק
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-medium text-foreground mb-1">לא נמצאו בקשות</p>
                      <p className="text-sm text-muted-foreground">לא נמצאו בקשות התואמות את החיפוש או הסינון שלך</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pagination */}
          {filteredRequests.length > requestsPerPage && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button
                variant="outline"
                size="icon"
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="rounded-full w-10 h-10 border-border hover:bg-blue-50 hover:border-blue-300"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
              {Array.from({ length: totalPages }, (_, i) => (
                <Button
                  key={i + 1}
                  variant={currentPage === i + 1 ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => paginate(i + 1)}
                  className={`rounded-full w-10 h-10 text-lg font-semibold ${currentPage === i + 1 ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'border-border text-foreground hover:bg-blue-50 hover:border-blue-300'}`}
                >
                  {i + 1}
                </Button>
              ))}
              <Button
                variant="outline"
                size="icon"
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="rounded-full w-10 h-10 border-border hover:bg-blue-50 hover:border-blue-300"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </div>
          )}
        </Card>

        {/* Request Details Modal */}
        <Dialog open={isRequestDetailsModalOpen} onOpenChange={setIsRequestDetailsModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-8" dir="rtl" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <DialogHeader className="border-b border-border pb-6 mb-6 mt-4">
              <DialogTitle className="text-3xl font-bold text-foreground text-right flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                פרטי בקשת שירות
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-right mt-2 text-lg">
                צפה בפרטים המלאים של בקשת השירות.
              </DialogDescription>
            </DialogHeader>

            {selectedRequest && (
              <div className="space-y-6 mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      כותרת
                    </Label>
                    <p className="text-foreground text-base font-medium">{selectedRequest.title}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      קטגוריה
                    </Label>
                    <p className="text-foreground text-base font-medium">{getCategoryName(selectedRequest.category)}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    תיאור
                  </Label>
                  <p className="text-foreground text-base leading-relaxed">{selectedRequest.description || 'אין תיאור.'}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      עדיפות
                    </Label>
                    <Badge className={`${getPriorityInfo(selectedRequest.priority || 'medium').color} border font-medium px-3 py-1 text-sm flex items-center gap-1 w-fit`}>
                      <Tag className="w-3 h-3" />
                      {getPriorityInfo(selectedRequest.priority || 'medium').label}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      סטטוס
                    </Label>
                    <Badge className={`${getStatusInfo(selectedRequest.status || 'pending').color} border font-medium px-3 py-1 text-sm flex items-center gap-1 w-fit`}>
                      {getStatusIcon(selectedRequest.status || 'pending')}
                      {getStatusInfo(selectedRequest.status || 'pending').label}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-right font-bold text-foreground text-lg flex items-center gap-2">
                    <CalendarDays className="w-4 h-4" />
                    תאריך יצירה
                  </Label>
                  <p className="text-foreground text-base font-medium">{formatDate(selectedRequest.created_at || '')}</p>
                </div>
              </div>
            )}

            <DialogFooter className="flex gap-4 pt-6 border-t border-border mt-8">
              <Button
                variant="outline"
                onClick={() => setIsRequestDetailsModalOpen(false)}
                className="px-8 h-12 border-border text-muted-foreground hover:bg-muted hover:border-border transition-all duration-200 text-lg rounded-lg"
              >
                <X className="w-5 h-5 ml-2" />
                סגור
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </LoadingOverlay>
  );
};

export default ContractorServiceRequestsPage;
