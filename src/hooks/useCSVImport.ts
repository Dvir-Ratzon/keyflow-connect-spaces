import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface CSVImportRecord {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  unit_number?: string;
  project_id: string;
  import_status: 'pending' | 'success' | 'error';
  error_message?: string;
  created_at: string;
}

interface CSVRow {
  email: string;
  full_name: string;
  phone?: string;
  unit_number?: string;
}

export const useCSVImport = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [parsedData, setParsedData] = useState<CSVRow[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch import records for the contractor
  const { data: importRecords = [], isLoading } = useQuery({
    queryKey: ['csv-import-temp', profile?.id],
    queryFn: async (): Promise<CSVImportRecord[]> => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from('csv_import_temp')
        .select('*')
        .eq('contractor_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Type cast the import_status to the expected union type
      return (data || []).map(record => ({
        ...record,
        import_status: record.import_status as 'pending' | 'success' | 'error'
      }));
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  // Parse CSV file
  const parseCSV = (file: File): Promise<CSVRow[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.split('\n').filter(line => line.trim());
          
          if (lines.length < 2) {
            reject(new Error('CSV file must have at least a header and one data row'));
            return;
          }

          const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
          const requiredFields = ['email', 'full_name'];
          
          // Check for required fields
          const missingFields = requiredFields.filter(field => !headers.includes(field));
          if (missingFields.length > 0) {
            reject(new Error(`Missing required fields: ${missingFields.join(', ')}`));
            return;
          }

          const data: CSVRow[] = [];
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            const row: any = {};
            
            headers.forEach((header, index) => {
              if (values[index]) {
                row[header] = values[index];
              }
            });

            // Validate required fields
            if (row.email && row.full_name) {
              data.push({
                email: row.email,
                full_name: row.full_name,
                phone: row.phone || '',
                unit_number: row.unit_number || '',
              });
            }
          }

          resolve(data);
        } catch (error) {
          reject(new Error('Invalid CSV format'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  // Upload CSV data to temp table
  const uploadCSVData = useMutation({
    mutationFn: async ({ data, projectId }: { data: CSVRow[], projectId: string }) => {
      if (!profile?.id) throw new Error('Not authenticated');

      const records = data.map(row => ({
        contractor_id: profile.id,
        email: row.email,
        full_name: row.full_name,
        phone: row.phone,
        unit_number: row.unit_number,
        project_id: projectId,
      }));

      const { error } = await supabase
        .from('csv_import_temp')
        .insert(records);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['csv-import-temp'] });
      toast.success('CSV data uploaded successfully');
    },
    onError: (error) => {
      toast.error(`Upload failed: ${error.message}`);
    },
  });

  // Process import
  const processImport = useMutation({
    mutationFn: async () => {
      if (!profile?.id) throw new Error('Not authenticated');

      const { data, error } = await supabase.rpc('process_csv_import', {
        import_batch_id: profile.id
      });

      if (error) throw error;
      return data;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['csv-import-temp'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-codes'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-dashboard-stats'] });
      
      if (result && result.length > 0) {
        const { success_count, error_count } = result[0];
        toast.success(`Import completed: ${success_count} successful, ${error_count} errors`);
      }
    },
    onError: (error) => {
      toast.error(`Import failed: ${error.message}`);
    },
  });

  // Clear import data
  const clearImportData = useMutation({
    mutationFn: async () => {
      if (!profile?.id) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('csv_import_temp')
        .delete()
        .eq('contractor_id', profile.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['csv-import-temp'] });
      toast.success('Import data cleared');
    },
    onError: (error) => {
      toast.error(`Clear failed: ${error.message}`);
    },
  });

  return {
    importRecords,
    isLoading,
    parsedData,
    setParsedData,
    isUploading,
    setIsUploading,
    parseCSV,
    uploadCSVData,
    processImport,
    clearImportData,
  };
};
