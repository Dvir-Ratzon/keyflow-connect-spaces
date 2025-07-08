import React from 'react';
import { Plus, MessageSquare, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Chat } from '@/hooks/useTenantChats';
import { cn } from '@/lib/utils';

interface TenantChatSidebarProps {
  chats: Chat[];
  currentChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onCreateChat: () => void;
  onDeleteChat: (chatId: string) => void;
  isCreating: boolean;
  isDeleting: boolean;
}

const TenantChatSidebar = ({
  chats,
  currentChatId,
  onSelectChat,
  onCreateChat,
  onDeleteChat,
  isCreating,
  isDeleting
}: TenantChatSidebarProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'היום';
    if (diffDays === 2) return 'אתמול';
    if (diffDays <= 7) return `לפני ${diffDays - 1} ימים`;
    
    return date.toLocaleDateString('he-IL', {
      day: 'numeric',
      month: 'short'
    });
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full" dir="rtl">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">היסטוריית צ'אטים</h3>
          <Button
            onClick={onCreateChat}
            disabled={isCreating}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="h-4 w-4 ml-1" />
            צ'אט חדש
          </Button>
        </div>
        <p className="text-sm text-gray-600">
          {chats.length} צ'אטים
        </p>
      </div>

      {/* Chat List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {chats.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500 text-sm mb-3">אין צ'אטים עדיין</p>
              <Button
                onClick={onCreateChat}
                disabled={isCreating}
                size="sm"
                variant="outline"
              >
                <Plus className="h-4 w-4 ml-1" />
                צור צ'אט ראשון
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className={cn(
                    "group relative p-3 rounded-lg border cursor-pointer transition-all",
                    currentChatId === chat.id
                      ? "bg-blue-50 border-blue-200 shadow-sm"
                      : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                  )}
                  onClick={() => onSelectChat(chat.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className={cn(
                        "font-medium text-sm truncate",
                        currentChatId === chat.id ? "text-blue-900" : "text-gray-900"
                      )}>
                        {chat.title}
                      </h4>
                      <p className={cn(
                        "text-xs mt-1",
                        currentChatId === chat.id ? "text-blue-600" : "text-gray-500"
                      )}>
                        {chat.last_message_at 
                          ? formatDate(chat.last_message_at)
                          : formatDate(chat.created_at)
                        }
                      </p>
                    </div>
                    
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                      disabled={isDeleting}
                      size="sm"
                      variant="ghost"
                      className={cn(
                        "h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity",
                        currentChatId === chat.id && "opacity-100"
                      )}
                    >
                      <Trash2 className="h-3 w-3 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default TenantChatSidebar;