
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorProjectsWithStats, useDeleteProject, ProjectWithStats } from '@/hooks/useContractorProjectsWithStats';
import CreateProjectDialog from '@/components/dialogs/CreateProjectDialog';
import EditProjectDialog from '@/components/dialogs/EditProjectDialog';
import DeleteProjectDialog from '@/components/dialogs/DeleteProjectDialog';
import ProjectsHeader from './projects/ProjectsHeader';
import ProjectsTable from './projects/ProjectsTable';
import ProjectsLoadingState from './projects/ProjectsLoadingState';
import ProjectsEmptyState from './projects/ProjectsEmptyState';
import ProjectsErrorState from './projects/ProjectsErrorState';
import { contractorLogger } from '@/utils/logger';

const ContractorProjectsPage: React.FC = () => {
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectWithStats | null>(null);

  const { data: projects = [], isLoading, error, refetch } = useContractorProjectsWithStats(profile?.id);
  const deleteProject = useDeleteProject();

  // Filter projects based on search
  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.address.toLowerCase().includes(search.toLowerCase())
  );

  const handleEdit = (project: ProjectWithStats) => {
    contractorLogger.debug('Opening edit dialog for project', { projectId: project.id, projectName: project.name });
    setSelectedProject(project);
    setEditDialogOpen(true);
  };

  const handleDelete = (project: ProjectWithStats) => {
    contractorLogger.debug('Opening delete dialog for project', { projectId: project.id, projectName: project.name });
    setSelectedProject(project);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedProject) {
      try {
        contractorLogger.info('Deleting project', { projectId: selectedProject.id, projectName: selectedProject.name });
        await deleteProject.mutateAsync(selectedProject.id);
        setDeleteDialogOpen(false);
        setSelectedProject(null);
        contractorLogger.info('Project deleted successfully');
      } catch (error) {
        contractorLogger.error('Error deleting project', error);
      }
    }
  };

  const handleCreateProject = () => {
    contractorLogger.debug('Opening create project dialog');
    setCreateDialogOpen(true);
  };

  if (error) {
    contractorLogger.error('Error loading projects page', error);
    return (
      <div dir="rtl" className="max-w-7xl mx-auto px-4 sm:px-6">
        <ProjectsErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <ProjectsHeader
          search={search}
          onSearchChange={setSearch}
          onCreateProject={handleCreateProject}
        />
      </div>

      <CreateProjectDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onProjectCreated={() => {
          contractorLogger.info('Project created successfully, refreshing list');
          setCreateDialogOpen(false);
          refetch();
        }}
      />

      <EditProjectDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        project={selectedProject}
      />

      <DeleteProjectDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        project={selectedProject}
        onConfirm={confirmDelete}
        isDeleting={deleteProject.isPending}
      />

      {isLoading && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <ProjectsLoadingState />
        </div>
      )}

      {!isLoading && projects.length === 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <ProjectsEmptyState onCreateProject={handleCreateProject} />
        </div>
      )}

      {!isLoading && filteredProjects.length > 0 && (
        <ProjectsTable
          projects={filteredProjects}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default ContractorProjectsPage;
