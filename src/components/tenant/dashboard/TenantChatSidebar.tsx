
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, MessageSquare, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<Chat | null>(null);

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

  const handleDeleteClick = (chat: Chat) => {
    setChatToDelete(chat);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!chatToDelete) return;
    
    deleteChat(chatToDelete.id);
    
    if (selectedChatId === chatToDelete.id) {
      const remainingChats = chats.filter(chat => chat.id !== chatToDelete.id);
      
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
    
    setDeleteDialogOpen(false);
    setChatToDelete(null);
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setChatToDelete(null);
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

  if (!isOpen || device.isMobile) return null;

  return (
    <>
      {/* Mobile: Modal Background Overlay */}
      {device.isMobile && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div
        className={`
          fixed z-50 bg-background border-border shadow-xl
          ${device.isMobile ? 
            // Mobile: Bottom sheet style
            `inset-x-0 bottom-0 top-1/3 rounded-t-2xl animate-in slide-in-from-bottom-full duration-300 ease-out` :
            // Desktop: Right slide-in
            `right-0 top-0 h-full w-80 border-l rounded-l-lg animate-in slide-in-from-right-full duration-300 ease-out`
          }
          ${device.hasNotch ? 'pb-safe-bottom' : ''}
        `}
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile: Drag Handle */}
        {device.isMobile && (
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-12 h-1 bg-muted rounded-full" />
          </div>
        )}

        {/* Header */}
        <div className={`
          flex items-center justify-between border-b border-border
          ${device.isMobile ? 'px-4 py-3' : 'p-4'}
        `}>
          <h2 className="text-lg font-semibold text-foreground">צ'אטים</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* New Chat Button */}
        <div className={`border-b border-border ${device.isMobile ? 'p-4' : 'p-4'}`}>
          <Button
            onClick={handleCreateNewChat}
            disabled={isCreating}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground justify-center gap-2"
            size={device.isMobile ? "default" : "sm"}
          >
            <Plus className="h-4 w-4" />
            צ׳אט חדש
          </Button>
        </div>

        {/* Chats List */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : chats.length === 0 ? (
            <div className="p-6 text-center">
              <MessageSquare className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-muted-foreground mb-1">אין צ׳אטים עדיין</p>
              <p className="text-sm text-muted-foreground/70">לחץ על "צ׳אט חדש" כדי להתחיל</p>
            </div>
          ) : (
            <div className={device.isMobile ? 'p-3 space-y-2' : 'p-3 space-y-1'}>
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`
                    rounded-lg border transition-all duration-200 cursor-pointer group
                    ${selectedChatId === chat.id
                      ? 'bg-primary/10 border-primary/20 shadow-sm'
                      : 'bg-card border-border hover:bg-muted/50 hover:border-muted-foreground/20'
                    }
                    ${device.isMobile ? 'p-4' : 'p-3'}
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
                            className="text-sm h-8 flex-1 bg-background"
                            dir="rtl"
                            autoFocus
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleSaveEdit}
                            className="h-8 w-8 p-0 hover:bg-green-100"
                          >
                            <Check className="h-3 w-3 text-green-600" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancelEdit}
                            className="h-8 w-8 p-0 hover:bg-red-100"
                          >
                            <X className="h-3 w-3 text-red-600" />
                          </Button>
                        </div>
                      ) : (
                        <>
                          <h4 className="font-medium text-foreground truncate text-sm leading-tight">
                            {chat.title || 'צ׳אט ללא שם'}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatChatDate(chat.updated_at)}
                          </p>
                        </>
                      )}
                    </div>
                    
                    {editingChatId !== chat.id && (
                      <div className={`
                        flex items-center gap-1 transition-opacity
                        ${device.isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
                      `}>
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
                            handleDeleteClick(chat);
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent
          className={`max-w-md ${device.isMobile ? 'rounded-2xl p-6 w-[90vw] max-w-xs left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 right-auto mx-0' : 'mx-4'}`}
          dir="rtl"
          style={device.isMobile ? { marginLeft: 'auto', marginRight: 'auto', left: '50%', right: 'auto', top: '50%', transform: 'translate(-50%, -50%)' } : {}}
        >
          <AlertDialogHeader className="text-right items-end">
            <AlertDialogTitle className="flex flex-row-reverse items-center gap-2 text-destructive text-right w-full justify-end">
              <Trash2 className="h-5 w-5" />
              מחיקת צ'אט
            </AlertDialogTitle>
            <AlertDialogDescription className="text-right leading-relaxed w-full">
              האם אתה בטוח שברצונך למחוק את הצ'אט
              <span className="font-semibold text-foreground"> "{chatToDelete?.title || 'ללא שם'}"</span>?
              <br />
              <span className="text-sm text-muted-foreground block mt-2">פעולה זו לא ניתנת לביטול.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          {/* Custom footer for mobile and desktop */}
          <div className={`flex flex-row-reverse gap-2 w-full ${device.isMobile ? 'mt-4 items-stretch' : ''}`}>
            <button
              onClick={handleConfirmDelete}
              className={`bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold transition w-full text-base py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-destructive/50 ${device.isMobile ? '' : 'max-w-[120px]'}`}
              type="button"
            >
              מחק
            </button>
            <button
              onClick={handleCancelDelete}
              className={`bg-white border border-border text-foreground font-bold transition w-full text-base py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-muted/50 ${device.isMobile ? '' : 'max-w-[120px]'}`}
              type="button"
            >
              ביטול
            </button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default TenantChatSidebar;
