
import React, { useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, Trash2, Star, CheckCircle, AlertCircle } from 'lucide-react';
import { useContractorBranding } from '@/hooks/useContractorBranding';

const CompanyFaviconUpload = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { branding, uploadFavicon, deleteFavicon, isLoading } = useContractorBranding();
  const [dragActive, setDragActive] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      validateAndUploadFile(file);
    }
  };

  const validateAndUploadFile = (file: File) => {
    // Check file size (1MB limit for favicon)
    if (file.size > 1 * 1024 * 1024) {
      alert('גודל הקובץ חייב להיות קטן מ-1MB');
      return;
    }
    
    // Check file type
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/x-icon'].includes(file.type)) {
      alert('סוג הקובץ חייב להיות: JPEG, PNG, GIF, WebP או ICO');
      return;
    }

    uploadFavicon.mutate(file);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteFavicon = () => {
    if (window.confirm('האם אתה בטוח שאתה רוצה למחוק את הפאביקון?')) {
      deleteFavicon.mutate();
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5" />
          פאביקון החברה
        </CardTitle>
        <CardDescription>
          העלה פאביקון של החברה שלך. הפאביקון יוצג בטאב הדפדפן ובסרגל הכתובות
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Current Favicon Display */}
          <div className="flex items-center justify-center">
            <div className="relative">
              <div className="h-16 w-16 rounded-lg bg-white border shadow flex items-center justify-center overflow-hidden">
                {branding?.favicon_url ? (
                  <img
                    src={branding.favicon_url}
                    alt="פאביקון החברה"
                    className="object-contain h-12 w-12"
                  />
                ) : (
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white text-sm font-bold h-full w-full flex items-center justify-center rounded-lg">
                    <Star className="h-6 w-6" />
                  </div>
                )}
              </div>
              {branding?.favicon_url && (
                <div className="absolute -top-2 -right-2">
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 ml-1" />
                    פעיל
                  </Badge>
                </div>
              )}
            </div>
          </div>

          {/* Preview Section */}
          {branding?.favicon_url && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">תצוגה מקדימה של הפאביקון</h4>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <img src={branding.favicon_url} alt="פאביקון 16x16" className="w-4 h-4" />
                  <span className="text-sm text-gray-600">16x16 פיקסלים</span>
                </div>
                <div className="flex items-center gap-2">
                  <img src={branding.favicon_url} alt="פאביקון 32x32" className="w-8 h-8" />
                  <span className="text-sm text-gray-600">32x32 פיקסלים</span>
                </div>
              </div>
            </div>
          )}

          {/* Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive 
                ? 'border-purple-400 bg-purple-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="bg-purple-100 p-3 rounded-full">
                  <Upload className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {branding?.favicon_url ? 'החלף פאביקון' : 'העלה פאביקון'}
                </h3>
                <p className="text-gray-600 mb-4">
                  גרור קובץ לכאן או לחץ לבחירה
                </p>
                
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    onClick={handleUploadClick}
                    disabled={uploadFavicon.isPending || isLoading}
                    className="w-full sm:w-auto"
                  >
                    <Upload className="ml-2 h-4 w-4" />
                    {uploadFavicon.isPending ? 'מעלה...' : 'בחר קובץ'}
                  </Button>
                  
                  {branding?.favicon_url && (
                    <Button
                      variant="outline"
                      onClick={handleDeleteFavicon}
                      disabled={deleteFavicon.isPending}
                      className="w-full sm:w-auto text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                    >
                      <Trash2 className="ml-2 h-4 w-4" />
                      {deleteFavicon.isPending ? 'מוחק...' : 'מחק פאביקון'}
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
              דרישות הקובץ לפאביקון
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>גודל מקסימלי: 1MB</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>פורמטים: ICO, PNG, JPEG, GIF, WebP</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>יחס גובה-רוחב: 1:1 (חובה)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>גדלים מומלצים: 16x16, 32x32, 48x48</span>
              </div>
            </div>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp,image/x-icon"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default CompanyFaviconUpload;
