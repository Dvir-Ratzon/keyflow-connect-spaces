import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Send } from "lucide-react";

interface CreateServiceRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Array<{ id: string; name: string; address: string }>;
  onRequestCreated: () => void;
}

export default function CreateServiceRequestDialog({
  open,
  onOpenChange,
  projects,
  onRequestCreated,
}: CreateServiceRequestDialogProps) {
  const { profile } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    project_id: "",
    title: "",
    description: "",
    category: "other",
    priority: "medium" as "low" | "medium" | "high" | "urgent",
  });

  // Find the contractor ID from the selected project
  const getContractorId = async (projectId: string) => {
    const { data: project } = await supabase
      .from("projects")
      .select("contractor_id")
      .eq("id", projectId)
      .single();
    
    return project?.contractor_id;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;

    setIsSubmitting(true);
    try {
      const contractorId = await getContractorId(formData.project_id);
      if (!contractorId) {
        throw new Error("לא ניתן למצוא את הקבלן עבור הפרויקט הנבחר");
      }

      const { error } = await supabase.from("service_requests").insert({
        tenant_id: profile.id,
        project_id: formData.project_id,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority,
        contractor_id: contractorId,
      });

      if (error) throw error;

      toast.success("הפנייה נוצרה בהצלחה");
      onRequestCreated();
      onOpenChange(false);
      setFormData({
        project_id: "",
        title: "",
        description: "",
        category: "other",
        priority: "medium",
      });
    } catch (error) {
      console.error("Error creating service request:", error);
      toast.error("שגיאה ביצירת הפנייה");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" dir="rtl">
        <DialogHeader dir="rtl">
          <DialogTitle>
            <span className="flex flex-row-reverse items-center gap-2">
              יצירת בקשת שירות חדשה
              <Send className="w-6 h-6 text-blue-600" />
            </span>
          </DialogTitle>
          <div className="flex w-full justify-end">
            <p className="text-gray-500 text-sm mt-1 text-right">צור בקשת שירות חדשה עם אפשרות לצרף קבצים</p>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project">פרויקט</Label>
            <Select
              value={formData.project_id}
              onValueChange={(value) => setFormData({ ...formData, project_id: value })}
              required
              dir="rtl"
            >
              <SelectTrigger dir="rtl" className="text-right">
                <SelectValue placeholder="בחר פרויקט" className="text-right" dir="rtl" />
              </SelectTrigger>
              <SelectContent className="text-right" dir="rtl">
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id} className="text-right" dir="rtl">
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">כותרת הפנייה</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">קטגוריה</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
              dir="rtl"
            >
              <SelectTrigger dir="rtl" className="text-right">
                <SelectValue className="text-right" dir="rtl" />
              </SelectTrigger>
              <SelectContent className="text-right" dir="rtl">
                <SelectItem value="electricity" className="text-right" dir="rtl">חשמל</SelectItem>
                <SelectItem value="plumbing" className="text-right" dir="rtl">אינסטלציה</SelectItem>
                <SelectItem value="hvac" className="text-right" dir="rtl">מיזוג אוויר</SelectItem>
                <SelectItem value="gas" className="text-right" dir="rtl">גז</SelectItem>
                <SelectItem value="dampness" className="text-right" dir="rtl">רטיבות</SelectItem>
                <SelectItem value="windows" className="text-right" dir="rtl">חלונות</SelectItem>
                <SelectItem value="doors" className="text-right" dir="rtl">דלתות</SelectItem>
                <SelectItem value="cleaning" className="text-right" dir="rtl">ניקיון</SelectItem>
                <SelectItem value="painting" className="text-right" dir="rtl">צביעה</SelectItem>
                <SelectItem value="other" className="text-right" dir="rtl">אחר</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">עדיפות</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) => setFormData({ ...formData, priority: value as "low" | "medium" | "high" | "urgent" })}
              dir="rtl"
            >
              <SelectTrigger dir="rtl" className="text-right">
                <SelectValue className="text-right" dir="rtl" />
              </SelectTrigger>
              <SelectContent className="text-right" dir="rtl">
                <SelectItem value="low" className="text-right" dir="rtl">נמוכה</SelectItem>
                <SelectItem value="medium" className="text-right" dir="rtl">בינונית</SelectItem>
                <SelectItem value="high" className="text-right" dir="rtl">גבוהה</SelectItem>
                <SelectItem value="urgent" className="text-right" dir="rtl">דחופה</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">תיאור הבעיה</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              ביטול
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "יוצר..." : "צור פנייה"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
