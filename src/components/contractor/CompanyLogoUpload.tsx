
import React, { useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Upload, Trash2, Building2, Image, CheckCircle, AlertCircle } from 'lucide-react';
import { useContractorBranding } from '@/hooks/useContractorBranding';

const CompanyLogoUpload = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { branding, uploadLogo, deleteLogo, isLoading } = useContractorBranding();
  const [dragActive, setDragActive] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      validateAndUploadFile(file);
    }
  };

  const validateAndUploadFile = (file: File) => {
    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      alert('גודל הקובץ חייב להיות קטן מ-5MB');
      return;
    }
    
    // Check file type
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      alert('סוג הקובץ חייב להיות: JPEG, PNG, GIF, WebP או SVG');
      return;
    }

    uploadLogo.mutate(file);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteLogo = () => {
    if (window.confirm('האם אתה בטוח שאתה רוצה למחוק את לוגו החברה?')) {
      deleteLogo.mutate();
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUploadFile(e.dataTransfer.files[0]);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Image className="h-5 w-5" />
          לוגו החברה
        </CardTitle>
        <CardDescription>
          העלה לוגו של החברה שלך. הלוגו יוצג בכל העמודים הציבוריים ובמערכת
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Current Logo Display */}
          <div className="flex items-center justify-center">
            <div className="relative">
              <div className="h-24 w-24 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden">
                {branding?.company_logo_url ? (
                  <img
                    src={branding.company_logo_url + '?v=' + Date.now()}
                    alt="לוגו החברה"
                    className="object-contain h-20 w-20 p-2"
                  />
                ) : (
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white text-xl font-bold h-full w-full flex items-center justify-center rounded-xl">
                    {branding?.company_name ? getInitials(branding.company_name) : <Building2 className="h-8 w-8" />}
                  </div>
                )}
              </div>
              {branding?.company_logo_url && (
                <div className="absolute -top-2 -right-2">
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 ml-1" />
                    פעיל
                  </Badge>
                </div>
              )}
            </div>
          </div>

          {/* Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Upload className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {branding?.company_logo_url ? 'החלף לוגו' : 'העלה לוגו'}
                </h3>
                <p className="text-gray-600 mb-4">
                  גרור קובץ לכאן או לחץ לבחירה
                </p>
                
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    onClick={handleUploadClick}
                    disabled={uploadLogo.isPending || isLoading}
                    className="w-full sm:w-auto"
                  >
                    <Upload className="ml-2 h-4 w-4" />
                    {uploadLogo.isPending ? 'מעלה...' : 'בחר קובץ'}
                  </Button>
                  
                  {branding?.company_logo_url && (
                    <Button
                      variant="outline"
                      onClick={handleDeleteLogo}
                      disabled={deleteLogo.isPending}
                      className="w-full sm:w-auto text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                    >
                      <Trash2 className="ml-2 h-4 w-4" />
                      {deleteLogo.isPending ? 'מוחק...' : 'מחק לוגו'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* File Requirements */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              דרישות הקובץ
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>גודל מקסימלי: 5MB</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>פורמטים: JPEG, PNG, GIF, WebP</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>יחס גובה-רוחב מומלץ: 1:1</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>רזולוציה מינימלית: 200x200 פיקסלים</span>
              </div>
            </div>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default CompanyLogoUpload;
