
import React, { memo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CreateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateRequestModal = memo(({
  isOpen,
  onClose
}: CreateRequestModalProps) => {
  const [formData, setFormData] = useState({
    tenantName: '',
    apartment: '',
    subject: '',
    description: '',
    priority: 'medium',
    email: '',
    phone: '',
    category: 'other'
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Creating request:', formData);
    // Implementation will be added later
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8" dir="rtl">
        <DialogHeader className="border-b border-gray-200 pb-6 mb-6">
          <DialogTitle className="text-3xl font-bold text-gray-900 text-right flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-clipboard-list text-white"></i>
            </div>
            יצירת בקשת שירות חדשה
          </DialogTitle>
          <p className="text-gray-500 text-right mt-2">מלא את הפרטים ליצירת בקשת שירות חדשה</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="tenantName" className="text-right font-medium text-gray-900">שם דייר</Label>
              <Input
                id="tenantName"
                value={formData.tenantName}
                onChange={(e) => handleInputChange('tenantName', e.target.value)}
                className="text-right h-11 rounded-xl border-gray-300"
                dir="rtl"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="apartment" className="text-right font-medium text-gray-900">מספר דירה</Label>
              <Input
                id="apartment"
                value={formData.apartment}
                onChange={(e) => handleInputChange('apartment', e.target.value)}
                className="text-right h-11 rounded-xl border-gray-300"
                dir="rtl"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject" className="text-right font-medium text-gray-900">נושא הבקשה</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => handleInputChange('subject', e.target.value)}
              className="text-right h-11 rounded-xl border-gray-300"
              dir="rtl"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="text-right font-medium text-gray-900">קטגוריה</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => handleInputChange('category', value)}
              dir="rtl"
            >
              <SelectTrigger className="h-11 rounded-xl border-gray-300">
                <SelectValue placeholder="בחר קטגוריה" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="electricity">חשמל</SelectItem>
                <SelectItem value="plumbing">אינסטלציה</SelectItem>
                <SelectItem value="hvac">מיזוג אוויר</SelectItem>
                <SelectItem value="gas">גז</SelectItem>
                <SelectItem value="dampness">רטיבות</SelectItem>
                <SelectItem value="windows">חלונות</SelectItem>
                <SelectItem value="doors">דלתות</SelectItem>
                <SelectItem value="cleaning">ניקיון</SelectItem>
                <SelectItem value="painting">צביעה</SelectItem>
                <SelectItem value="other">אחר</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-right font-medium text-gray-900">תיאור מפורט</Label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="w-full h-24 p-3 text-right border border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none"
              dir="rtl"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority" className="text-right font-medium text-gray-900">עדיפות</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) => handleInputChange('priority', value)}
              dir="rtl"
            >
              <SelectTrigger className="h-11 rounded-xl border-gray-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">נמוך</SelectItem>
                <SelectItem value="medium">בינוני</SelectItem>
                <SelectItem value="high">גבוה</SelectItem>
                <SelectItem value="urgent">דחוף</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-right font-medium text-gray-900">אימייל ליצירת קשר</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="text-right h-11 rounded-xl border-gray-300"
                dir="rtl"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-right font-medium text-gray-900">טלפון ליצירת קשר</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="text-right h-11 rounded-xl border-gray-300"
                dir="rtl"
                required
              />
            </div>
          </div>

          <div className="flex justify-start gap-4 pt-6 border-t border-gray-200 mt-8">
            <Button 
              type="submit"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 h-12 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
            >
              <i className="fas fa-paper-plane ml-2"></i>
              צור בקשה
            </Button>
            
            <Button 
              type="button"
              onClick={onClose}
              className="px-8 h-12 border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 rounded-xl"
              variant="outline"
            >
              <i className="fas fa-times ml-2"></i>
              ביטול
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
});

CreateRequestModal.displayName = 'CreateRequestModal';

export default CreateRequestModal;
