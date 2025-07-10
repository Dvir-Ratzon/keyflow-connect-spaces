
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, MessageSquare, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTenantChats } from '@/hooks/useTenantChats';
import { useAdvancedDevice } from '@/hooks/useAdvancedDevice';
import type { Chat } from '@/hooks/useTenantChat';

interface TenantChatSidebarProps {
  selectedChatId: string | null;
  onChatSelect: (chatId: string) => void;
  onNewChat: (newChatId: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const TenantChatSidebar: React.FC<TenantChatSidebarProps> = ({
  selectedChatId,
  onChatSelect,
  onNewChat,
  isOpen,
  onClose
}) => {
  const device = useAdvancedDevice();
  const { chats, isLoading, createChat, createChatAndReturnId, updateChatTitle, deleteChat, isCreating } = useTenantChats();
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const handleCreateNewChat = async () => {
    try {
      const newChatId = await createChatAndReturnId();
      onNewChat(newChatId);
      if (device.isMobile) onClose();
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
          onNewChat(remainingChats[0].id);
        } else {
          try {
            const newChatId = await createChatAndReturnId();
            onNewChat(newChatId);
          } catch (error) {
            console.error('Error creating new chat after deletion:', error);
            onNewChat('');
          }
        }
      }
    }
  };

  const handleChatSelect = (chatId: string) => {
    onChatSelect(chatId);
    if (device.isMobile) onClose();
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

  // Mobile overlay and modal-style design
  if (device.isMobile) {
    return (
      <>
        {/* Backdrop overlay */}
        {isOpen && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
            onClick={onClose}
            style={{ zIndex: 999 }}
          />
        )}
        
        {/* Mobile modal sidebar */}
        <div 
          className={`
            fixed bottom-0 left-0 right-0 
            bg-white rounded-t-2xl shadow-2xl 
            transform transition-transform duration-300 ease-out
            ${isOpen ? 'translate-y-0' : 'translate-y-full'}
            max-h-[85vh] flex flex-col
            ${device.hasNotch ? 'pb-safe-bottom' : 'pb-4'}
          `}
          style={{ zIndex: 1000 }}
          dir="rtl"
        >
          {/* Mobile header with drag handle */}
          <div className="flex-shrink-0 px-4 pt-4 pb-2">
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4"></div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">הצ'אטים שלי</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <Button
              onClick={handleCreateNewChat}
              disabled={isCreating}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white justify-center gap-2 min-h-[48px]"
            >
              <Plus className="h-5 w-5" />
              צ׳אט חדש
            </Button>
          </div>

          {/* Mobile chats list */}
          <div className="flex-1 overflow-y-auto px-4">
            {isLoading ? (
              <div className="flex justify-center items-center h-32">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : chats.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <MessageSquare className="h-16 w-16 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium mb-1">אין צ׳אטים עדיין</p>
                <p className="text-sm">לחץ על "צ׳אט חדש" כדי להתחיל</p>
              </div>
            ) : (
              <div className="space-y-2 pb-4">
                {chats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`
                      p-4 rounded-xl cursor-pointer transition-all duration-200
                      ${selectedChatId === chat.id
                        ? 'bg-blue-50 border-2 border-blue-200 shadow-sm'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      }
                      min-h-[60px] flex items-center
                    `}
                    onClick={() => handleChatSelect(chat.id)}
                  >
                    {editingChatId === chat.id ? (
                      <div className="flex items-center gap-2 w-full" onClick={(e) => e.stopPropagation()}>
                        <Input
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEdit();
                            if (e.key === 'Escape') handleCancelEdit();
                          }}
                          className="text-base h-10 flex-1"
                          dir="rtl"
                          autoFocus
                        />
                        <Button size="sm" variant="ghost" onClick={handleSaveEdit} className="h-10 w-10 p-0">
                          <Check className="h-4 w-4 text-green-600" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={handleCancelEdit} className="h-10 w-10 p-0">
                          <X className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between w-full">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 truncate text-base">
                            {chat.title || 'צ׳אט ללא שם'}
                          </h4>
                          <p className="text-sm text-gray-500 mt-1">
                            {formatChatDate(chat.updated_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0 mr-3">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartEdit(chat);
                            }}
                            className="h-10 w-10 p-0 hover:bg-blue-100"
                          >
                            <Edit2 className="h-4 w-4 text-blue-600" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteChat(chat.id);
                            }}
                            className="h-10 w-10 p-0 hover:bg-red-100"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  // Desktop sidebar design
  return (
    <div 
      className={`
        fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-100 
        shadow-xl flex flex-col z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
      `}
      dir="rtl"
    >
      {/* Desktop header */}
      <div className="p-5 border-b border-blue-100 flex-shrink-0 bg-gradient-to-l from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-blue-900">הצ'אטים שלי</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-blue-700 hover:bg-blue-100"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <Button
          onClick={handleCreateNewChat}
          disabled={isCreating}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white justify-center gap-2"
        >
          <Plus className="h-4 w-4" />
          צ׳אט חדש
        </Button>
      </div>

      {/* Desktop chats list */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center items-center h-32">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : chats.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="font-medium mb-1">אין צ׳אטים עדיין</p>
            <p className="text-sm">לחץ על "צ׳אט חדש" כדי להתחיל</p>
          </div>
        ) : (
          <div className="p-3">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`
                  p-3 rounded-lg mb-2 cursor-pointer transition-all duration-200 group
                  ${selectedChatId === chat.id
                    ? 'bg-blue-50 border border-blue-200 shadow-sm'
                    : 'hover:bg-gray-50 border border-transparent'
                  }
                `}
                onClick={() => handleChatSelect(chat.id)}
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
                        <Button size="sm" variant="ghost" onClick={handleSaveEdit} className="h-8 w-8 p-0">
                          <Check className="h-3 w-3 text-green-600" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={handleCancelEdit} className="h-8 w-8 p-0">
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
