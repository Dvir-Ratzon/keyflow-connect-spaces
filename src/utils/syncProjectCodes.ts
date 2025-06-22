
import { supabase } from "@/integrations/supabase/client";

/**
 * פונקציה לסנכרון קודי גישה מטבלת projects לטבלת project_codes
 * שימושית עבור פרויקטים קיימים שאין להם רשומה בטבלת project_codes
 */
export async function syncProjectCodes() {
  try {
    console.log('Starting project codes synchronization...');
    
    // שליפת כל הפרויקטים שיש להם קוד גישה
    const { data: projects, error: projectsError } = await supabase
      .from("projects")
      .select("id, access_code, name")
      .not("access_code", "is", null);
      
    if (projectsError) {
      console.error("Error fetching projects:", projectsError);
      return { success: false, error: projectsError };
    }
    
    if (!projects || projects.length === 0) {
      return { success: true, message: "No projects with access codes found" };
    }
    
    console.log(`Found ${projects.length} projects with access codes`);
    
    // עבור כל פרויקט, בדוק אם יש לו קוד פעיל בטבלת project_codes
    let createdCount = 0;
    let skippedCount = 0;
    
    for (const project of projects) {
      if (!project.access_code) continue;
      
      console.log(`Checking project ${project.name} (${project.id})`);
      
      // בדיקה אם כבר יש קוד פעיל
      const { data: existingCodes, error: codesError } = await supabase
        .from("project_codes")
        .select("id")
        .eq("project_id", project.id)
        .eq("is_active", true);
        
      if (codesError) {
        console.error(`Error checking codes for project ${project.id}:`, codesError);
        continue;
      }
      
      // אם אין קוד פעיל, צור קוד חדש בהתבסס על access_code של הפרויקט
      if (!existingCodes || existingCodes.length === 0) {
        console.log(`Creating new code for project ${project.name}: ${project.access_code}`);
        
        const { error: insertError } = await supabase
          .from("project_codes")
          .insert({
            project_id: project.id,
            code: project.access_code,
            is_active: true
          });
          
        if (insertError) {
          console.error(`Error creating code for project ${project.id}:`, insertError);
        } else {
          createdCount++;
          console.log(`Successfully created code for project ${project.name}`);
        }
      } else {
        skippedCount++;
        console.log(`Project ${project.name} already has an active code`);
      }
    }
    
    return { 
      success: true, 
      message: `Synchronization completed. Created ${createdCount} new active codes. Skipped ${skippedCount} projects that already had active codes.`,
      details: {
        totalProjects: projects.length,
        created: createdCount,
        skipped: skippedCount
      }
    };
  } catch (error) {
    console.error("Error synchronizing project codes:", error);
    return { success: false, error };
  }
}
