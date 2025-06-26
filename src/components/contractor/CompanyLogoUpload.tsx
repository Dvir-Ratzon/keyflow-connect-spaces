
import React, { useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Upload, Trash2, Building2 } from 'lucide-react';
import { useContractorBranding } from '@/hooks/useContractorBranding';

const CompanyLogoUpload = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { branding, uploadLogo, deleteLogo } = useContractorBranding();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('גודל הקובץ חייב להיות קטן מ-5MB');
        return;
      }
      
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
        alert('סוג הקובץ חייב להיות: JPEG, PNG, GIF או WebP');
        return;
      }

      uploadLogo.mutate(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteLogo = () => {
    if (window.confirm('האם אתה בטוח שאתה רוצה למחוק את לוגו החברה?')) {
      deleteLogo.mutate();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          לוגו החברה
        </CardTitle>
        <CardDescription>
          העלה לוגו של החברה שלך. הלוגו יוצג בכל העמודים הציבוריים
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          <Avatar className="h-20 w-20">
            <AvatarImage src={branding?.company_logo_url || ''} alt="לוגו החברה" />
            <AvatarFallback className="bg-blue-100 text-blue-600 text-lg">
              {branding?.company_name?.charAt(0) || 'C'}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleUploadClick}
              disabled={uploadLogo.isPending}
              className="w-full"
            >
              <Upload className="ml-2 h-4 w-4" />
              {uploadLogo.isPending ? 'מעלה...' : 'העלה לוגו'}
            </Button>
            {branding?.company_logo_url && (
              <Button
                variant="outline"
                onClick={handleDeleteLogo}
                disabled={deleteLogo.isPending}
                className="w-full text-red-600 hover:text-red-700"
              >
                <Trash2 className="ml-2 h-4 w-4" />
                {deleteLogo.isPending ? 'מוחק...' : 'מחק לוגו'}
              </Button>
            )}
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
        <p className="text-sm text-gray-500 mt-4">
          גודל מקסימלי: 5MB. פורמטים נתמכים: JPEG, PNG, GIF, WebP
        </p>
      </CardContent>
    </Card>
  );
};

export default CompanyLogoUpload;
