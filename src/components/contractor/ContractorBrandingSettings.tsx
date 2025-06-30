import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Building2, Palette, Edit, Save, X, Globe, Phone, MapPin, FileText } from 'lucide-react';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import CompanyLogoUpload from './CompanyLogoUpload';

const ContractorBrandingSettings = () => {
  const { branding, updateBranding, isLoading } = useContractorBranding();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    company_website: '',
    company_description: '',
    company_phone: '',
    company_address: '',
  });

  useEffect(() => {
    if (branding) {
      setFormData({
        company_name: branding.company_name || '',
        company_website: branding.company_website || '',
        company_description: branding.company_description || '',
        company_phone: branding.company_phone || '',
        company_address: branding.company_address || '',
      });
    }
  }, [branding]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBranding.mutate(formData, {
      onSuccess: () => {
        setIsEditing(false);
      }
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset form data to original values
    if (branding) {
      setFormData({
        company_name: branding.company_name || '',
        company_website: branding.company_website || '',
        company_description: branding.company_description || '',
        company_phone: branding.company_phone || '',
        company_address: branding.company_address || '',
      });
    }
  };

  const hasCompleteInfo = () => {
    return formData.company_name && formData.company_website && formData.company_phone && formData.company_address && formData.company_description;
  };

  if (isLoading) {
    return (
      <div className="space-y-6" dir="rtl">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded-lg w-64 mb-4"></div>
          <div className="h-6 bg-gray-200 rounded-lg w-96"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="animate-pulse">
            <div className="h-64 bg-gray-200 rounded-lg"></div>
          </div>
          <div className="animate-pulse">
            <div className="h-64 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <Palette className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">מיתוג החברה</h1>
            <p className="text-gray-600 mt-1">נהל את המיתוג והמראה של החברה שלך</p>
          </div>
        </div>
        
        {!hasCompleteInfo() && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                <FileText className="h-3 w-3 ml-1" />
                מידע חסר
              </Badge>
              <span className="text-sm text-amber-700">
                השלם את פרטי החברה כדי לשפר את הנראות שלך בפני דיירים
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Logo Upload Section */}
        <div>
          <CompanyLogoUpload />
        </div>

        {/* Company Information Preview */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              תצוגה מקדימה
            </CardTitle>
            <CardDescription>
              איך החברה שלך תיראה לדיירים
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {formData.company_name || 'שם החברה'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {formData.company_description || 'תיאור החברה יופיע כאן'}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                {formData.company_website && (
                  <div className="flex items-center gap-2 text-blue-600">
                    <Globe className="h-4 w-4" />
                    <span>{formData.company_website}</span>
                  </div>
                )}
                {formData.company_phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="h-4 w-4" />
                    <span>{formData.company_phone}</span>
                  </div>
                )}
                {formData.company_address && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span>{formData.company_address}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Company Details Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            פרטי החברה
          </CardTitle>
          <CardDescription>
            {isEditing ? 'עדכן את פרטי החברה שלך' : 'פרטי החברה שלך שיוצגו לדיירים ובעמודים הציבוריים'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isEditing ? (
            // View Mode
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    שם החברה
                  </Label>
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <p className="text-gray-900 font-medium">
                      {formData.company_name || 'לא הוזן'}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    אתר האינטרנט
                  </Label>
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <p className="text-gray-900">
                      {formData.company_website ? (
                        <a href={formData.company_website} target="_blank" rel="noopener noreferrer" 
                           className="text-blue-600 hover:text-blue-800 underline">
                          {formData.company_website}
                        </a>
                      ) : (
                        'לא הוזן'
                      )}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    טלפון החברה
                  </Label>
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <p className="text-gray-900">
                      {formData.company_phone ? (
                        <a href={`tel:${formData.company_phone}`} className="text-blue-600 hover:text-blue-800">
                          {formData.company_phone}
                        </a>
                      ) : (
                        'לא הוזן'
                      )}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    כתובת החברה
                  </Label>
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <p className="text-gray-900">{formData.company_address || 'לא הוזנה'}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  תיאור החברה
                </Label>
                <div className="p-4 bg-gray-50 rounded-lg border min-h-[120px]">
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {formData.company_description || 'לא הוזן תיאור'}
                  </p>
                </div>
              </div>
              <Separator />
              <Button onClick={handleEditClick} className="w-full md:w-auto">
                <Edit className="ml-2 h-4 w-4" />
                עדכן פרטים
              </Button>
            </div>
          ) : (
            // Edit Mode
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="company_name" className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    שם החברה
                  </Label>
                  <Input
                    id="company_name"
                    value={formData.company_name}
                    onChange={(e) => handleInputChange('company_name', e.target.value)}
                    placeholder="הזן שם החברה"
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company_website" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    אתר האינטרנט
                  </Label>
                  <Input
                    id="company_website"
                    type="url"
                    value={formData.company_website}
                    onChange={(e) => handleInputChange('company_website', e.target.value)}
                    placeholder="https://example.com"
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company_phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    טלפון החברה
                  </Label>
                  <Input
                    id="company_phone"
                    value={formData.company_phone}
                    onChange={(e) => handleInputChange('company_phone', e.target.value)}
                    placeholder="03-1234567"
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company_address" className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    כתובת החברה
                  </Label>
                  <Input
                    id="company_address"
                    value={formData.company_address}
                    onChange={(e) => handleInputChange('company_address', e.target.value)}
                    placeholder="רחוב ותיק 1, תל אביב"
                    className="h-12"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="company_description" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  תיאור החברה
                </Label>
                <Textarea
                  id="company_description"
                  value={formData.company_description}
                  onChange={(e) => handleInputChange('company_description', e.target.value)}
                  placeholder="תיאור קצר על החברה שלך, השירותים שאתה מספק, והניסיון שלך בתחום..."
                  rows={5}
                  className="resize-none"
                />
                <p className="text-sm text-gray-500">
                  {formData.company_description.length}/500 תווים
                </p>
              </div>
              <Separator />
              <div className="flex gap-3">
                <Button 
                  type="submit" 
                  disabled={updateBranding.isPending}
                  className="flex-1 md:flex-none"
                >
                  <Save className="ml-2 h-4 w-4" />
                  {updateBranding.isPending ? 'שומר...' : 'שמור שינויים'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={handleCancelEdit}
                  className="flex-1 md:flex-none"
                >
                  <X className="ml-2 h-4 w-4" />
                  ביטול
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorBrandingSettings;
