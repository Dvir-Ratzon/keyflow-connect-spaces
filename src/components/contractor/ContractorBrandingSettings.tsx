
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Building2, Palette } from 'lucide-react';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import CompanyLogoUpload from './CompanyLogoUpload';

const ContractorBrandingSettings = () => {
  const { branding, updateBranding } = useContractorBranding();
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
    updateBranding.mutate(formData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Palette className="h-8 w-8 text-blue-600" />
          מיתוג החברה
        </h1>
        <p className="text-gray-600 mt-2">נהל את המיתוג והמראה של החברה שלך</p>
      </div>

      <CompanyLogoUpload />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            פרטי החברה
          </CardTitle>
          <CardDescription>
            עדכן את פרטי החברה שלך שיוצגו לדיירים ובעמודים הציבוריים
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company_name">שם החברה</Label>
                <Input
                  id="company_name"
                  value={formData.company_name}
                  onChange={(e) => handleInputChange('company_name', e.target.value)}
                  placeholder="הזן שם החברה"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company_website">אתר האינטרנט</Label>
                <Input
                  id="company_website"
                  type="url"
                  value={formData.company_website}
                  onChange={(e) => handleInputChange('company_website', e.target.value)}
                  placeholder="https://example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company_phone">טלפון החברה</Label>
                <Input
                  id="company_phone"
                  value={formData.company_phone}
                  onChange={(e) => handleInputChange('company_phone', e.target.value)}
                  placeholder="03-1234567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company_address">כתובת החברה</Label>
                <Input
                  id="company_address"
                  value={formData.company_address}
                  onChange={(e) => handleInputChange('company_address', e.target.value)}
                  placeholder="רחוב ותיק 1, תל אביב"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="company_description">תיאור החברה</Label>
              <Textarea
                id="company_description"
                value={formData.company_description}
                onChange={(e) => handleInputChange('company_description', e.target.value)}
                placeholder="תיאור קצר על החברה שלך..."
                rows={4}
              />
            </div>
            <Separator />
            <Button 
              type="submit" 
              disabled={updateBranding.isPending}
              className="w-full md:w-auto"
            >
              {updateBranding.isPending ? 'שומר...' : 'שמור שינויים'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorBrandingSettings;
