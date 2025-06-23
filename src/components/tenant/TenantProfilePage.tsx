
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { User, Mail, Phone, Building, Calendar } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";

const TenantProfilePage = () => {
  const { profile, user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || "",
    phone: profile?.phone || "",
  });

  // Get tenant project info
  const { data: tenantProject } = useQuery({
    queryKey: ["tenant-project-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;

      const { data, error } = await supabase
        .from("project_tenants")
        .select(`
          unit_number,
          joined_at,
          project:project_id (
            name,
            address,
            contractor:contractor_id (
              full_name,
              email,
              phone
            )
          )
        `)
        .eq("tenant_id", profile.id)
        .single();

      if (error) {
        console.error("Error fetching tenant project:", error);
        return null;
      }
      
      return data;
    },
    enabled: !!profile?.id,
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: { full_name: string; phone: string }) => {
      const { error } = await supabase
        .from("profiles")
        .update(data)
        .eq("id", profile?.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("הפרופיל עודכן בהצלחה");
      setIsEditing(false);
    },
    onError: (error) => {
      toast.error("שגיאה בעדכון הפרופיל");
      console.error("Error updating profile:", error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("he-IL", {
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(date);
  };

  if (!profile) {
    return (
      <Layout title="פרופיל">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="פרופיל">
      <div className="container max-w-2xl mx-auto p-4" dir="rtl">
        <div className="space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2 text-right">
                  <User className="h-5 w-5" />
                  פרטים אישיים
                </CardTitle>
                <Button
                  variant={isEditing ? "outline" : "default"}
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? "בטל" : "ערוך"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="full_name" className="text-right">שם מלא</Label>
                    <Input
                      id="full_name"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="text-right"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone" className="text-right">טלפון</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="text-right"
                      dir="ltr"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" disabled={updateProfileMutation.isPending}>
                      {updateProfileMutation.isPending ? "שומר..." : "שמור"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                      בטל
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">שם מלא:</span>
                    <span>{profile.full_name}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">אימייל:</span>
                    <span dir="ltr">{profile.email}</span>
                  </div>
                  
                  {profile.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">טלפון:</span>
                      <span dir="ltr">{profile.phone}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">נרשמת:</span>
                    <span>{formatDate(profile.created_at)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Project Information */}
          {tenantProject && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-right">
                  <Building className="h-5 w-5" />
                  פרטי הפרויקט
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg text-right">{tenantProject.project?.name}</h3>
                  <p className="text-muted-foreground text-right">{tenantProject.project?.address}</p>
                  {tenantProject.unit_number && (
                    <p className="text-sm text-muted-foreground text-right">
                      דירה מס׳ {tenantProject.unit_number}
                    </p>
                  )}
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">קבלן:</span>
                    <span>{tenantProject.project?.contractor?.full_name}</span>
                  </div>
                  
                  {tenantProject.project?.contractor?.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">אימייל קבלן:</span>
                      <span dir="ltr">{tenantProject.project.contractor.email}</span>
                    </div>
                  )}
                  
                  {tenantProject.project?.contractor?.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">טלפון קבלן:</span>
                      <span dir="ltr">{tenantProject.project.contractor.phone}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">הצטרפת לפרויקט:</span>
                    <span>{formatDate(tenantProject.joined_at)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default TenantProfilePage;
