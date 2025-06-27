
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
        <DialogHeader>
          <DialogTitle>יצירת פנייה חדשה</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project">פרויקט</Label>
            <Select
              value={formData.project_id}
              onValueChange={(value) => setFormData({ ...formData, project_id: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="בחר פרויקט" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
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
            >
              <SelectTrigger>
                <SelectValue />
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
            <Label htmlFor="priority">עדיפות</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) => setFormData({ ...formData, priority: value as "low" | "medium" | "high" | "urgent" })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">נמוכה</SelectItem>
                <SelectItem value="medium">בינונית</SelectItem>
                <SelectItem value="high">גבוהה</SelectItem>
                <SelectItem value="urgent">דחופה</SelectItem>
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
