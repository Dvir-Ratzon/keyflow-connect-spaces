
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { useCSVImport } from '@/hooks/useCSVImport';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { useAuth } from '@/hooks/useAuth';

interface CSVUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CSVUploadModal = ({ isOpen, onClose }: CSVUploadModalProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [error, setError] = useState('');
  
  const { parseCSV, setParsedData, uploadCSVData } = useCSVImport();
  const { profile } = useAuth();
  const { data: projects = [] } = useContractorProjects(profile?.id);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please select a CSV file');
      return;
    }

    setSelectedFile(file);
    setError('');

    try {
      const data = await parseCSV(file);
      setParsedData(data);
    } catch (err: any) {
      setError(err.message);
      setSelectedFile(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedProjectId) {
      setError('Please select a file and project');
      return;
    }

    try {
      const data = await parseCSV(selectedFile);
      await uploadCSVData.mutateAsync({ data, projectId: selectedProjectId });
      onClose();
      setSelectedFile(null);
      setSelectedProjectId('');
      setParsedData([]);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setSelectedProjectId('');
    setError('');
    setParsedData([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center gap-2">
            <Upload className="h-5 w-5" />
            העלאת קובץ CSV
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project">פרויקט</Label>
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger>
                <SelectValue placeholder="בחר פרויקט" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="csvFile">קובץ CSV</Label>
            <Input
              id="csvFile"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="text-right"
            />
            <div className="text-sm text-gray-500 text-right">
              <FileText className="h-4 w-4 inline ml-1" />
              הקובץ חייב לכלול: email, full_name (phone, unit_number אופציונליים)
            </div>
          </div>

          {error && (
            <Alert variant="destructive" className="text-right">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2 pt-4">
            <Button 
              onClick={handleUpload} 
              disabled={!selectedFile || !selectedProjectId || uploadCSVData.isPending}
              className="flex-1"
            >
              {uploadCSVData.isPending ? 'מעלה...' : 'העלה'}
            </Button>
            <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
              ביטול
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CSVUploadModal;
