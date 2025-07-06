
import { useState, useMemo } from 'react';
import { useDebounce } from '@/hooks/useDebounce';

interface Announcement {
  id: string;
  title: string;
  content: string;
  target_tenant_id: string | null;
  created_at: string;
}

export const useDebouncedAnnouncementFilters = (announcements: Announcement[]) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  
  // Debounce search term to avoid excessive filtering
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  
  // Memoized filtered results
  const filteredAnnouncements = useMemo(() => {
    return announcements.filter(announcement => {
      const matchesSearch = debouncedSearchTerm === '' || 
        announcement.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        announcement.content.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      
      const matchesType = typeFilter === 'all' || 
        (typeFilter === 'personal' && announcement.target_tenant_id) ||
        (typeFilter === 'general' && !announcement.target_tenant_id);
      
      return matchesSearch && matchesType;
    });
  }, [announcements, debouncedSearchTerm, typeFilter]);

  return {
    searchTerm,
    setSearchTerm,
    typeFilter,
    setTypeFilter,
    filteredAnnouncements
  };
};
