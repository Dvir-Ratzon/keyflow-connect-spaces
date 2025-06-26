
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  useServiceCategories, 
  useCreateServiceCategory, 
  useUpdateServiceCategory, 
  useDeleteServiceCategory 
} from '@/hooks/useServiceCategories';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { Database } from '@/integrations/supabase/types';

type ServiceCategory = Database['public']['Tables']['service_categories']['Row'];

const ServiceCategoriesManager = () => {
  const { data: categories, isLoading } = useServiceCategories();
  const createCategory = useCreateServiceCategory();
  const updateCategory = useUpdateServiceCategory();
  const deleteCategory = useDeleteServiceCategory();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    icon: '',
    color: '#808080'
  });

  const handleEdit = (category: ServiceCategory) => {
    setEditingId(category.id);
    setFormData({
      name: category.name,
      icon: category.icon || '',
      color: category.color || '#808080'
    });
  };

  const handleSave = async (categoryId: string) => {
    try {
      await updateCategory.mutateAsync({
        id: categoryId,
        updates: formData
      });
      setEditingId(null);
      setFormData({ name: '', icon: '', color: '#808080' });
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  const handleAdd = async () => {
    if (!formData.name.trim()) return;

    try {
      const maxSortOrder = Math.max(...(categories?.map(c => c.sort_order || 0) || [0]));
      await createCategory.mutateAsync({
        name: formData.name,
        icon: formData.icon,
        color: formData.color,
        sort_order: maxSortOrder + 1
      });
      setShowAddForm(false);
      setFormData({ name: '', icon: '', color: '#808080' });
    } catch (error) {
      console.error('Error creating category:', error);
    }
  };

  const handleDelete = async (categoryId: string) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק קטגוריה זו?')) {
      try {
        await deleteCategory.mutateAsync(categoryId);
      } catch (error) {
        console.error('Error deleting category:', error);
      }
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setShowAddForm(false);
    setFormData({ name: '', icon: '', color: '#808080' });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex justify-center items-center p-8">
          <Spinner />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>ניהול קטגוריות שירות</CardTitle>
          <Button
            onClick={() => setShowAddForm(true)}
            disabled={showAddForm}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            הוסף קטגוריה
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add new category form */}
        {showAddForm && (
          <Card className="p-4 border-dashed">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <Label htmlFor="add-name">שם הקטגוריה</Label>
                <Input
                  id="add-name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="שם הקטגוריה"
                  dir="rtl"
                />
              </div>
              <div>
                <Label htmlFor="add-icon">אייקון</Label>
                <Input
                  id="add-icon"
                  value={formData.icon}
                  onChange={(e) => setFormData({...formData, icon: e.target.value})}
                  placeholder="🔧"
                  dir="rtl"
                />
              </div>
              <div>
                <Label htmlFor="add-color">צבע</Label>
                <div className="flex gap-2">
                  <Input
                    id="add-color"
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({...formData, color: e.target.value})}
                    className="w-16"
                  />
                  <Input
                    value={formData.color}
                    onChange={(e) => setFormData({...formData, color: e.target.value})}
                    placeholder="#808080"
                    className="flex-1"
                    dir="rtl"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleAdd}
                disabled={createCategory.isPending || !formData.name.trim()}
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {createCategory.isPending ? 'שומר...' : 'שמור'}
              </Button>
              <Button
                variant="outline"
                onClick={handleCancel}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                ביטול
              </Button>
            </div>
          </Card>
        )}

        {/* Categories list */}
        <div className="space-y-2">
          {categories?.map((category) => (
            <Card key={category.id} className="p-4">
              {editingId === category.id ? (
                // Edit mode
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <Label htmlFor={`edit-name-${category.id}`}>שם הקטגוריה</Label>
                    <Input
                      id={`edit-name-${category.id}`}
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`edit-icon-${category.id}`}>אייקון</Label>
                    <Input
                      id={`edit-icon-${category.id}`}
                      value={formData.icon}
                      onChange={(e) => setFormData({...formData, icon: e.target.value})}
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`edit-color-${category.id}`}>צבע</Label>
                    <div className="flex gap-2">
                      <Input
                        id={`edit-color-${category.id}`}
                        type="color"
                        value={formData.color}
                        onChange={(e) => setFormData({...formData, color: e.target.value})}
                        className="w-16"
                      />
                      <Input
                        value={formData.color}
                        onChange={(e) => setFormData({...formData, color: e.target.value})}
                        className="flex-1"
                        dir="rtl"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                // View mode
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge 
                      style={{ backgroundColor: category.color }}
                      className="text-white"
                    >
                      {category.icon} {category.name}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      מיין: {category.sort_order}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(category)}
                      className="flex items-center gap-1"
                    >
                      <Edit className="h-3 w-3" />
                      ערוך
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      className="flex items-center gap-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                      מחק
                    </Button>
                  </div>
                </div>
              )}

              {editingId === category.id && (
                <div className="flex gap-2 mt-4">
                  <Button
                    onClick={() => handleSave(category.id)}
                    disabled={updateCategory.isPending || !formData.name.trim()}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {updateCategory.isPending ? 'שומר...' : 'שמור'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    className="flex items-center gap-2"
                  >
                    <X className="h-4 w-4" />
                    ביטול
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>

        {categories?.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            אין קטגוריות זמינות
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ServiceCategoriesManager;
