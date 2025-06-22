
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Database } from "@/integrations/supabase/types";

type Project = Database['public']['Tables']['projects']['Row'];

interface CreateProjectCodeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
}

export function CreateProjectCodeDialog({ isOpen, onClose, project }: CreateProjectCodeDialogProps) {
  const [code, setCode] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  // פונקציה ליצירת קוד אקראי
  const generateRandomCode = () => {
    setIsGenerating(true);
    // יצירת קוד אקראי בן 6 תווים (אותיות גדולות + מספרים)
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    setCode(result);
    setIsGenerating(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim()) {
      toast.error("יש להזין או לייצר קוד גישה");
      return;
    }
    
    if (code.trim().length !== 6) {
      toast.error("קוד גישה חייב להיות באורך 6 תווים");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // בדיקה אם הקוד קיים כבר
      const { data: existingCode } = await supabase
        .from("project_codes")
        .select("id")
        .eq("code", code.trim().toUpperCase())
        .maybeSingle();
        
      if (existingCode) {
        toast.error("קוד גישה זה כבר קיים במערכת, אנא בחר קוד אחר");
        return;
      }
      
      // הפיכת כל הקודים הקיימים של הפרויקט ללא פעילים
      await supabase
        .from("project_codes")
        .update({ is_active: false })
        .eq("project_id", project.id);
      
      // יצירת קוד גישה חדש
      const { error: insertError } = await supabase
        .from("project_codes")
        .insert({
          code: code.trim().toUpperCase(),
          project_id: project.id,
          is_active: true
        });
      
      if (insertError) {
        console.error("Error creating project code:", insertError);
        toast.error("שגיאה ביצירת קוד גישה");
        return;
      }
      
      // עדכון הקוד בטבלת projects גם כן
      const { error: updateError } = await supabase
        .from("projects")
        .update({ access_code: code.trim().toUpperCase() })
        .eq("id", project.id);
        
      if (updateError) {
        console.error("Error updating project access_code:", updateError);
      }
      
      // רענון הנתונים בממשק
      queryClient.invalidateQueries({ queryKey: ["contractor-projects-with-codes"] });
      queryClient.invalidateQueries({ queryKey: ["contractor-projects"] });
      
      toast.success(`קוד גישה חדש נוצר בהצלחה: ${code.trim().toUpperCase()}`);
      setCode("");
      onClose();
      
    } catch (error) {
      console.error("Create project code error:", error);
      toast.error("שגיאה ביצירת קוד גישה");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>יצירת קוד גישה חדש לפרויקט</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-1">
            <Label>פרויקט</Label>
            <div className="bg-muted/50 p-2 rounded">{project?.name}</div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="accessCode">קוד גישה</Label>
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={generateRandomCode}
                disabled={isGenerating || isSubmitting}
                className="text-xs h-7"
              >
                {isGenerating ? "מייצר..." : "ייצר קוד"}
              </Button>
            </div>
            
            <Input
              id="accessCode"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="הזן קוד או לחץ על 'ייצר קוד'"
              className="uppercase text-center font-mono"
              maxLength={6}
              disabled={isSubmitting}
            />
            <p className="text-sm text-muted-foreground">
              קוד גישה צריך להיות באנגלית, 6 תווים בדיוק
            </p>
          </div>
          
          <div className="space-y-2 pt-4">
            <p className="text-sm text-amber-600">
              ⚠️ שים לב! יצירת קוד חדש תבטל את כל הקודים הקודמים לפרויקט זה.
            </p>
          </div>
          
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              ביטול
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "יוצר..." : "צור קוד חדש"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
