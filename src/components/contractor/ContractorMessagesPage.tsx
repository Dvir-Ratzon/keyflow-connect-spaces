
import React, { useState } from 'react';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import CreateAnnouncementDialog from '@/components/dialogs/CreateAnnouncementDialog';
import { ViewAnnouncementDialog } from '@/components/dialogs/ViewAnnouncementDialog';
import DeleteAnnouncementDialog from '@/components/dialogs/DeleteAnnouncementDialog';
import MessagesPageHeader from './messages/MessagesPageHeader';
import CombinedMessagesFilters from './messages/CombinedMessagesFilters';
import MessagesList from './messages/MessagesList';
import { useMessagesData } from './messages/useMessagesData';
import { contractorLogger } from '@/utils/logger';

interface Announcement {
  id: string;
  title: string;
  content: string;
  project_id: string;
  contractor_id: string;
  target_tenant_id: string | null;
  created_at: string;
  updated_at: string;
  projects?: {
    id: string;
    name: string;
  };
  target_tenant?: {
    id: string;
    full_name: string;
  } | null;
}

const ContractorMessagesPage: React.FC = () => {
  const {
    projects,
    announcements,
    searchTerm,
    setSearchTerm,
    selectedProject,
    setSelectedProject,
    messageFilter,
    setMessageFilter,
    dateFilter,
    setDateFilter,
    projectsLoading,
    announcementsLoading,
    refetchAnnouncements,
    deleteAnnouncementMutation
  } = useMessagesData();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [viewAnnouncement, setViewAnnouncement] = useState<Announcement | null>(null);
  const [deleteAnnouncement, setDeleteAnnouncement] = useState<Announcement | null>(null);

  const handleNewMessage = () => {
    setShowCreateDialog(true);
  };

  const handleAnnouncementCreated = async () => {
    contractorLogger.info('Handling announcement creation completion');
    // Use the enhanced refetch function
    await refetchAnnouncements();
    contractorLogger.info('Announcement creation handling completed');
  };

  const handleViewAnnouncement = (announcement: Announcement) => {
    setViewAnnouncement(announcement);
  };

  const handleDeleteAnnouncement = (announcement: Announcement) => {
    setDeleteAnnouncement(announcement);
  };

  const handleConfirmDelete = async () => {
    if (deleteAnnouncement) {
      contractorLogger.info('Starting announcement deletion', { announcementId: deleteAnnouncement.id });
      deleteAnnouncementMutation.mutate(deleteAnnouncement.id);
      setDeleteAnnouncement(null);
    }
  };

  const handleRefresh = async () => {
    contractorLogger.info('Manual refresh triggered from header');
    await refetchAnnouncements();
  };

  if (projectsLoading || announcementsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <LoadingOverlay isLoading={true} message="טוען הודעות...">
          <div className="max-w-7xl mx-auto">
            <div className="h-96 bg-gray-100 animate-pulse rounded-xl"></div>
          </div>
        </LoadingOverlay>
      </div>
    );
  }

  return (
    <>
      <div dir="rtl" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <MessagesPageHeader onNewMessage={handleNewMessage} />
        
        <CombinedMessagesFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          projects={projects}
          selectedFilter={messageFilter}
          onFilterChange={setMessageFilter}
          dateFilter={dateFilter}
          onDateFilterChange={setDateFilter}
        />
        
        <MessagesList
          announcements={announcements}
          searchTerm={searchTerm}
          selectedProject={selectedProject}
          onViewAnnouncement={handleViewAnnouncement}
          onDeleteAnnouncement={handleDeleteAnnouncement}
          onRefresh={handleRefresh}
        />
      </div>

      <CreateAnnouncementDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        projects={projects}
        onAnnouncementCreated={handleAnnouncementCreated}
      />

      <ViewAnnouncementDialog
        open={!!viewAnnouncement}
        onOpenChange={(open) => !open && setViewAnnouncement(null)}
        announcement={viewAnnouncement}
      />

      <DeleteAnnouncementDialog
        open={!!deleteAnnouncement}
        onOpenChange={(open) => !open && setDeleteAnnouncement(null)}
        announcement={deleteAnnouncement}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteAnnouncementMutation.isPending}
      />
    </>
  );
};

export default ContractorMessagesPage;
