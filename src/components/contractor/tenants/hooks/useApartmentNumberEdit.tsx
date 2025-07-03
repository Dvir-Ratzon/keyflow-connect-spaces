
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useApartmentNumberEdit = (refetch: () => void) => {
  const [editingApartmentNumber, setEditingApartmentNumber] = useState<string | null>(null);
  const [apartmentNumberValue, setApartmentNumberValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleEditApartmentNumber = (tenantId: string, currentApartmentNumber: string) => {
    setEditingApartmentNumber(tenantId);
    setApartmentNumberValue(currentApartmentNumber || '');
  };

  const handleSaveApartmentNumber = async (tenantId: string) => {
    if (isSaving) return;
    
    setIsSaving(true);
    try {
      console.log('Saving apartment number:', apartmentNumberValue, 'for tenant:', tenantId);
      
      // Call the RPC function
      const { error } = await supabase
        .rpc('update_tenant_apartment_number', {
          tenant_id: tenantId,
          new_apartment_number: apartmentNumberValue.trim() || null
        });

      if (error) {
        console.error('RPC Error updating apartment number:', error);
        throw error;
      }

      console.log('Successfully updated apartment number via RPC');
      toast.success('מספר הדירה עודכן בהצלחה');
      setEditingApartmentNumber(null);
      setApartmentNumberValue('');
      
      // Force refresh the data to ensure consistency
      await refetch();
    } catch (error) {
      console.error('Error updating apartment number:', error);
      toast.error('שגיאה בעדכון מספר הדירה');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingApartmentNumber(null);
    setApartmentNumberValue('');
  };

  return {
    editingApartmentNumber,
    apartmentNumberValue,
    isSaving,
    setApartmentNumberValue,
    handleEditApartmentNumber,
    handleSaveApartmentNumber,
    handleCancelEdit,
  };
};
