
import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { contractorLogger } from "@/utils/logger";

interface Profile {
  id: string;
  role: string;
}

interface EnhancedCreateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
}

export const EnhancedCreateProjectDialog = React.memo(function EnhancedCreateProjectDialog({ isOpen, onClose, profile }: EnhancedCreateProjectDialogProps) {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    status: "planning" as "planning" | "active" | "paused" | "completed",
  });
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(''); // Clear error when user starts typing
  };
  
  const handleSelectChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const generateAccessCode = () => {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    
    for (let i = 0; i < 6; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    return code;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validation
    if (!formData.name.trim()) {
      setError("שם הפרויקט הוא שדה חובה");
      return;
    }
    
    if (!formData.address.trim()) {
      setError("כתובת הפרויקט היא שדה חובה");
      return;
    }

    if (!profile?.id) {
      setError("שגיאת אימות: לא ניתן לזהות את המשתמש");
      return;
    }

    if (profile.role !== 'contractor') {
      setError("הרשאה נדחתה: רק קבלנים יכולים ליצור פרויקטים");
      return;
    }
    
    setIsLoading(true);
    
    try {
      contractorLogger.info('Creating project for contractor', { contractorId: profile.id });
      
      // Create the project
      const { data: project, error: projectError } = await supabase
        .from("projects")
        .insert({
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          address: formData.address.trim(),
          contractor_id: profile.id,
          status: formData.status,
        })
        .select()
        .single();
        
      if (projectError) {
        console.error("Error creating project:", projectError);
        if (projectError.code === 'PGRST116') {
          throw new Error('שגיאת הרשאות: אין לך הרשאה ליצור פרויקטים');
        } else if (projectError.code === '23505') {
          throw new Error('פרויקט עם השם הזה כבר קיים');
        } else {
          throw new Error(`שגיאה ביצירת הפרויקט: ${projectError.message || 'שגיאה לא ידועה'}`);
        }
      }

      if (!project) {
        throw new Error('שגיאה: לא התקבלו נתוני הפרויקט מהשרת');
      }

      contractorLogger.info('Project created successfully', { projectId: project.id });

      // Generate unique access code
      let accessCode = generateAccessCode();
      let attempts = 0;
      const maxAttempts = 5;

      // Ensure code uniqueness
      while (attempts < maxAttempts) {
        const { data: existingCode, error: checkError } = await supabase
          .from('project_codes')
          .select('id')
          .eq('code', accessCode)
          .maybeSingle();

        if (checkError && checkError.code !== 'PGRST116') {
          console.error('Error checking code uniqueness:', checkError);
          throw new Error('שגיאה בבדיקת ייחודיות קוד הגישה');
        }

        if (!existingCode) break;
        
        accessCode = generateAccessCode();
        attempts++;
      }

      if (attempts >= maxAttempts) {
        throw new Error('שגיאה ביצירת קוד גישה ייחודי, אנא נסה שוב');
      }

      // Create project code in the separate table
      const { error: codeError } = await supabase
        .from('project_codes')
        .insert({
          project_id: project.id,
          code: accessCode,
          is_active: true,
        });

      if (codeError) {
        console.error('Error creating project code:', codeError);
        // Try to clean up the project if code creation fails
        await supabase.from('projects').delete().eq('id', project.id);
        throw new Error('שגיאה ביצירת קוד הגישה לפרויקט');
      } else {
        contractorLogger.info('Project code created successfully in project_codes table');
      }
      
      // Refresh project list
      await queryClient.invalidateQueries({ 
        queryKey: ["contractor-projects-with-codes", profile.id] 
      });
      
      toast.success("הפרויקט נוצר בהצלחה!");
      
      // Reset form and close dialog
      setFormData({
        name: "",
        description: "",
        address: "",
        status: "planning",
      });
      
      onClose();
    } catch (error: any) {
      console.error("Error in project creation:", error);
      const errorMessage = error?.message || "שגיאה לא צפויה ביצירת הפרויקט";
      setError(errorMessage);
      toast.error(errorMessage);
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
          {error && (
            <Alert variant="destructive" className="text-right">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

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
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose} 
              disabled={isLoading}
            >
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
});
EnhancedCreateProjectDialog.displayName = 'EnhancedCreateProjectDialog';
