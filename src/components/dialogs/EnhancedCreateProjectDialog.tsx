
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

interface Profile {
  id: string;
  role: string;
}

interface EnhancedCreateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
}

export function EnhancedCreateProjectDialog({ isOpen, onClose, profile }: EnhancedCreateProjectDialogProps) {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    status: "planning" as "planning" | "active" | "paused" | "completed",
  });
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleSelectChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // פונקציה לייצור קוד גישה אקראי
  const generateAccessCode = () => {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // ללא אותיות מבלבלות כמו I, O, 1, 0
    let code = "";
    
    for (let i = 0; i < 6; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    return code;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // בדיקות תקינות
    if (!formData.name.trim()) {
      toast.error("שם הפרויקט הוא שדה חובה");
      return;
    }
    
    if (!formData.address.trim()) {
      toast.error("כתובת הפרויקט היא שדה חובה");
      return;
    }
    
    setIsLoading(true);
    
    try {
      const accessCode = generateAccessCode();
      
      console.log('Creating project for contractor:', profile.id);
      
      // יצירת הפרויקט
      const { data: project, error: projectError } = await supabase
        .from("projects")
        .insert({
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          address: formData.address.trim(),
          contractor_id: profile.id,
          status: formData.status,
          access_code: accessCode,
        })
        .select()
        .single();
        
      if (projectError) {
        console.error("Error creating project:", projectError);
        throw new Error(`שגיאה ביצירת הפרויקט: ${projectError.message}`);
      }

      console.log('Project created successfully:', project);

      // יצירת קוד הפרויקט בטבלה הנפרדת
      const { error: codeError } = await supabase
        .from('project_codes')
        .insert({
          project_id: project.id,
          code: accessCode,
          is_active: true,
        });

      if (codeError) {
        console.error('Error creating project code:', codeError);
      } else {
        console.log('Project code created successfully in project_codes table');
      }
      
      // רענון הנתונים ברשימת הפרויקטים
      await queryClient.invalidateQueries({ 
        queryKey: ["contractor-projects-with-codes", profile.id] 
      });
      
      toast.success("הפרויקט נוצר בהצלחה!");
      
      // איפוס הטופס וסגירת הדיאלוג
      setFormData({
        name: "",
        description: "",
        address: "",
        status: "planning",
      });
      
      onClose();
    } catch (error: any) {
      console.error("Error in project creation:", error);
      toast.error(error.message || "שגיאה ביצירת הפרויקט");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>יצירת פרויקט חדש</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">שם הפרויקט *</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="הזן את שם הפרויקט"
              required
              className="text-right"
              disabled={isLoading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="address">כתובת *</Label>
            <Input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="הזן את כתובת הפרויקט"
              required
              className="text-right"
              disabled={isLoading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">תיאור הפרויקט</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="תיאור קצר של הפרויקט (אופציונלי)"
              rows={3}
              className="text-right"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">סטטוס</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => handleSelectChange("status", value)}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="בחר סטטוס" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="planning">תכנון</SelectItem>
                <SelectItem value="active">פעיל</SelectItem>
                <SelectItem value="paused">מושהה</SelectItem>
                <SelectItem value="completed">הושלם</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              ביטול
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "יוצר פרויקט..." : "צור פרויקט"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
