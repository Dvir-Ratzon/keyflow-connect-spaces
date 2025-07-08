
import React, { useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Trash2, Building2, Image, CheckCircle, AlertCircle, Star } from 'lucide-react';
import { useContractorBranding } from '@/hooks/useContractorBranding';

const CompanyLogoUpload = () => {
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const faviconFileInputRef = useRef<HTMLInputElement>(null);
  const { branding, uploadLogo, deleteLogo, uploadFavicon, deleteFavicon, isLoading } = useContractorBranding();
  const [logoDragActive, setLogoDragActive] = useState(false);
  const [faviconDragActive, setFaviconDragActive] = useState(false);

  const validateAndUploadLogo = (file: File) => {
    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      alert('גודל הקובץ חייב להיות קטן מ-5MB');
      return;
    }
    
    // Check file type
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
      alert('סוג הקובץ חייב להיות: JPEG, PNG, GIF או WebP');
      return;
    }

    uploadLogo.mutate(file);
  };

  const validateAndUploadFavicon = (file: File) => {
    // Check file size (1MB limit for favicon)
    if (file.size > 1 * 1024 * 1024) {
      alert('גודל הפיקון חייב להיות קטן מ-1MB');
      return;
    }
    
    // Check file type
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/x-icon'].includes(file.type)) {
      alert('סוג הקובץ חייב להיות: JPEG, PNG, GIF, WebP או ICO');
      return;
    }

    uploadFavicon.mutate(file);
  };

  const handleLogoUploadClick = () => {
    logoFileInputRef.current?.click();
  };

  const handleFaviconUploadClick = () => {
    faviconFileInputRef.current?.click();
  };

  const handleLogoFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      validateAndUploadLogo(file);
    }
  };

  const handleFaviconFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      validateAndUploadFavicon(file);
    }
  };

  const handleDeleteLogo = () => {
    if (window.confirm('האם אתה בטוח שאתה רוצה למחוק את לוגו החברה?')) {
      deleteLogo.mutate();
    }
  };

  const handleDeleteFavicon = () => {
    if (window.confirm('האם אתה בטוח שאתה רוצה למחוק את פיקון החברה?')) {
      deleteFavicon.mutate();
    }
  };

  const handleLogoDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setLogoDragActive(true);
    } else if (e.type === "dragleave") {
      setLogoDragActive(false);
    }
  };

  const handleFaviconDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setFaviconDragActive(true);
    } else if (e.type === "dragleave") {
      setFaviconDragActive(false);
    }
  };

  const handleLogoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLogoDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUploadLogo(e.dataTransfer.files[0]);
    }
  };

  const handleFaviconDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFaviconDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUploadFavicon(e.dataTransfer.files[0]);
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
          לוגו ופיקון החברה
        </CardTitle>
        <CardDescription>
          העלה לוגו ופיקון של החברה שלך. הלוגו יוצג בכל העמודים הציבוריים והפיקון יוצג בכרטיסיית הדפדפן
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="logo" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="logo">לוגו החברה</TabsTrigger>
            <TabsTrigger value="favicon">פיקון החברה</TabsTrigger>
          </TabsList>
          
          <TabsContent value="logo" className="space-y-6">
            {/* Current Logo Display */}
            <div className="flex items-center justify-center">
              <div className="relative">
                <div className="h-24 w-24 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden">
                  {branding?.company_logo_url ? (
                    <img
                      src={branding.company_logo_url}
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

            {/* Logo Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                logoDragActive 
                  ? 'border-blue-400 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleLogoDrag}
              onDragLeave={handleLogoDrag}
              onDragOver={handleLogoDrag}
              onDrop={handleLogoDrop}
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
                      onClick={handleLogoUploadClick}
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

            {/* Logo Requirements */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                דרישות הלוגו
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
                  <span>רזולוציה מינימלית: 200x200 פיקסלים</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>מתאים לתצוגה גדולה</span>
                </div>
              </div>
            </div>

            {/* Hidden File Input for Logo */}
            <input
              ref={logoFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleLogoFileSelect}
              className="hidden"
            />
          </TabsContent>

          <TabsContent value="favicon" className="space-y-6">
            {/* Current Favicon Display */}
            <div className="flex items-center justify-center">
              <div className="relative">
                <div className="h-16 w-16 rounded-lg bg-white border shadow flex items-center justify-center overflow-hidden">
                  {branding?.favicon_url ? (
                    <img
                      src={branding.favicon_url}
                      alt="פיקון החברה"
                      className="object-contain h-12 w-12 p-1"
                    />
                  ) : (
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white text-sm font-bold h-full w-full flex items-center justify-center rounded-lg">
                      {branding?.company_name ? getInitials(branding.company_name) : <Star className="h-6 w-6" />}
                    </div>
                  )}
                </div>
                {branding?.favicon_url && (
                  <div className="absolute -top-2 -right-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                      <CheckCircle className="h-2 w-2 ml-1" />
                      פעיל
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            {/* Favicon Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                faviconDragActive 
                  ? 'border-purple-400 bg-purple-50' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleFaviconDrag}
              onDragLeave={handleFaviconDrag}
              onDragOver={handleFaviconDrag}
              onDrop={handleFaviconDrop}
            >
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="bg-purple-100 p-3 rounded-full">
                    <Star className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {branding?.favicon_url ? 'החלף פיקון' : 'העלה פיקון'}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    גרור קובץ לכאן או לחץ לבחירה
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                      onClick={handleFaviconUploadClick}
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
                        {deleteFavicon.isPending ? 'מוחק...' : 'מחק פיקון'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Favicon Requirements */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                דרישות הפיקון
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>גודל מקסימלי: 1MB</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>פורמטים: JPEG, PNG, GIF, WebP, ICO</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>יחס גובה-רוחב מומלץ: 1:1</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>רזולוציה מומלצת: 32x32 פיקסלים</span>
                </div>
              </div>
            </div>

            {/* Hidden File Input for Favicon */}
            <input
              ref={faviconFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp,image/x-icon"
              onChange={handleFaviconFileSelect}
              className="hidden"
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default CompanyLogoUpload;
