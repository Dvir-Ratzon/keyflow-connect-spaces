import React, { useState } from 'react';
import { Plus, Edit2, Trash2, MessageSquare, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTenantChats } from '@/hooks/useTenantChats';
import type { Chat } from '@/hooks/useTenantChat';

interface TenantChatSidebarProps {
  selectedChatId: string | null;
  onChatSelect: (chatId: string) => void;
  onNewChat: (newChatId: string) => void;
}

const TenantChatSidebar: React.FC<TenantChatSidebarProps> = ({
  selectedChatId,
  onChatSelect,
  onNewChat
}) => {
  const { chats, isLoading, createChat, createChatAndReturnId, updateChatTitle, deleteChat, isCreating } = useTenantChats();
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const handleCreateNewChat = async () => {
    try {
      const newChatId = await createChatAndReturnId();
      onNewChat(newChatId);
    } catch (error) {
      console.error('Error creating new chat:', error);
    }
  };

  const handleStartEdit = (chat: Chat) => {
    setEditingChatId(chat.id);
    setEditingTitle(chat.title || '');
  };

  const handleSaveEdit = () => {
    if (editingChatId && editingTitle.trim()) {
      updateChatTitle({ chatId: editingChatId, title: editingTitle.trim() });
      setEditingChatId(null);
      setEditingTitle('');
    }
  };

  const handleCancelEdit = () => {
    setEditingChatId(null);
    setEditingTitle('');
  };

  const handleDeleteChat = async (chatId: string) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק את הצ׳אט הזה?')) {
      deleteChat(chatId);
      
      if (selectedChatId === chatId) {
        const remainingChats = chats.filter(chat => chat.id !== chatId);
        
        if (remainingChats.length > 0) {
          // יש עוד צ'אטים - עבור לראשון
          onNewChat(remainingChats[0].id);
        } else {
          // אין יותר צ'אטים - צור צ'אט חדש
          try {
            const newChatId = await createChatAndReturnId();
            onNewChat(newChatId);
          } catch (error) {
            console.error('Error creating new chat after deletion:', error);
            // אם נכשל ביצירת צ'אט חדש, אפס את הבחירה
            onNewChat('');
          }
        }
      }
    }
  };

  const formatChatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'היום';
    } else if (diffDays === 2) {
      return 'אתמול';
    } else if (diffDays <= 7) {
      return `לפני ${diffDays - 1} ימים`;
    } else {
      return date.toLocaleDateString('he-IL');
    }
  };

  return (
    <div className="w-64 bg-white border-l border-gray-100 flex flex-col h-full" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 p-5 border-b border-blue-100 flex-shrink-0">
        <Button
          onClick={handleCreateNewChat}
          disabled={isCreating}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white justify-center gap-2"
        >
          <Plus className="h-4 w-4" />
          צ׳אט חדש
        </Button>
      </div>

      {/* Chats List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center items-center h-32">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : chats.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p>אין צ׳אטים עדיין</p>
            <p className="text-sm">לחץ על "צ׳אט חדש" כדי להתחיל</p>
          </div>
        ) : (
          <div className="p-2">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`p-3 rounded-lg mb-2 cursor-pointer transition-colors group ${
                  selectedChatId === chat.id
                    ? 'bg-blue-50 border border-blue-200'
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
                onClick={() => onChatSelect(chat.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    {editingChatId === chat.id ? (
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <Input
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEdit();
                            if (e.key === 'Escape') handleCancelEdit();
                          }}
                          className="text-sm h-8 flex-1"
                          dir="rtl"
                          autoFocus
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleSaveEdit}
                          className="h-8 w-8 p-0"
                        >
                          <Check className="h-3 w-3 text-green-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCancelEdit}
                          className="h-8 w-8 p-0"
                        >
                          <X className="h-3 w-3 text-red-600" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <h4 className="font-medium text-gray-900 truncate text-sm">
                          {chat.title || 'צ׳אט ללא שם'}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatChatDate(chat.updated_at)}
                        </p>
                      </>
                    )}
                  </div>
                  
                  {editingChatId !== chat.id && (
                    <div className="flex items-center gap-1 transition-opacity opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEdit(chat);
                        }}
                        className="h-8 w-8 p-0 hover:bg-blue-100"
                      >
                        <Edit2 className="h-3 w-3 text-blue-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteChat(chat.id);
                        }}
                        className="h-8 w-8 p-0 hover:bg-red-100"
                      >
                        <Trash2 className="h-3 w-3 text-red-600" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TenantChatSidebar;