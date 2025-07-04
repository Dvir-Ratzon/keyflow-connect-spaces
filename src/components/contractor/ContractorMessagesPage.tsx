
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { useContractorMessages } from '@/hooks/useContractorMessages';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { MessageSquare, Clock, User, Building, CheckCheck, Search, Paperclip, Download } from 'lucide-react';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';

const ContractorMessagesPage = () => {
  const { profile } = useAuth();
  const { data: projects = [] } = useContractorProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { 
    messages, 
    isLoading, 
    markAsRead, 
    markAllAsRead,
    isMarkingAsRead,
    isMarkingAllAsRead
  } = useContractorMessages(selectedProjectId);

  // Filter messages by search term
  const filteredMessages = messages.filter(message => 
    message.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
    message.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    message.tenant?.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const unreadCount = filteredMessages.filter(m => !m.is_read).length;

  const handleMarkAsRead = (messageId: string) => {
    markAsRead.mutate(messageId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate(selectedProjectId);
  };

  const downloadAttachment = (fileUrl: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto" dir="rtl">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-blue-600" />
            הודעות מדיירים
          </h1>
          <p className="text-gray-600 mt-1">
            ניהול הודעות מדיירים בפרויקטים שלך
          </p>
        </div>
        
        {unreadCount > 0 && (
          <Button 
            onClick={handleMarkAllAsRead}
            disabled={isMarkingAllAsRead}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isMarkingAllAsRead ? <Spinner className="w-4 h-4 mr-2" /> : <CheckCheck className="w-4 h-4 mr-2" />}
            סמן הכל כנקרא ({unreadCount})
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="חיפוש הודעות..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </div>
        
        <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="בחר פרויקט" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל הפרויקטים</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">סה"כ הודעות</p>
                <p className="text-2xl font-bold text-gray-900">{filteredMessages.length}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">הודעות חדשות</p>
                <p className="text-2xl font-bold text-red-600">{unreadCount}</p>
              </div>
              <Clock className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">הודעות נקראו</p>
                <p className="text-2xl font-bold text-green-600">{filteredMessages.length - unreadCount}</p>
              </div>
              <CheckCheck className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {filteredMessages.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">אין הודעות להצגה</p>
              <p className="text-gray-500 text-sm mt-2">
                {searchTerm ? 'לא נמצאו הודעות התואמות לחיפוש' : 'הודעות מדיירים יופיעו כאן'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredMessages.map((message) => (
            <Card 
              key={message.id} 
              className={`${!message.is_read ? 'border-blue-200 bg-blue-50' : 'border-gray-200'} hover:shadow-md transition-shadow`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="font-medium text-gray-900">
                        {message.tenant?.full_name}
                      </span>
                      {message.tenant?.email && (
                        <span className="text-sm text-gray-500">
                          ({message.tenant.email})
                        </span>
                      )}
                      {!message.is_read && (
                        <Badge variant="destructive" className="text-xs">
                          חדש
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                      <div className="flex items-center gap-1">
                        <Building className="w-4 h-4" />
                        {message.project?.name}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {format(new Date(message.created_at), 'dd/MM/yyyy HH:mm', { locale: he })}
                      </div>
                    </div>
                    
                    {message.subject && (
                      <CardTitle className="text-lg mb-2">
                        {message.subject}
                      </CardTitle>
                    )}
                  </div>
                  
                  {!message.is_read && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleMarkAsRead(message.id)}
                      disabled={isMarkingAsRead}
                      className="mr-2"
                    >
                      {isMarkingAsRead ? <Spinner className="w-3 h-3" /> : 'סמן כנקרא'}
                    </Button>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="whitespace-pre-wrap text-gray-700 mb-4">
                  {message.message}
                </div>
                
                {message.attachments && message.attachments.length > 0 && (
                  <div className="border-t pt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                      <Paperclip className="w-4 h-4" />
                      קבצים מצורפים:
                    </p>
                    <div className="space-y-2">
                      {message.attachments.map((attachment) => (
                        <div 
                          key={attachment.id}
                          className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-2">
                            <Paperclip className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-700">
                              {attachment.file_name}
                            </span>
                            {attachment.file_size && (
                              <span className="text-xs text-gray-500">
                                ({Math.round(attachment.file_size / 1024)} KB)
                              </span>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => downloadAttachment(attachment.file_url, attachment.file_name)}
                            className="h-8 px-2"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ContractorMessagesPage;
