import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailConfirmationRequest {
  email: string;
  userId: string;
  confirmationUrl: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, userId, confirmationUrl }: EmailConfirmationRequest = await req.json();

    console.log(`Sending email confirmation to: ${email} for user: ${userId}`);

    const emailResponse = await resend.emails.send({
      from: "אישור מייל <onboarding@resend.dev>",
      to: [email],
      subject: "אישור שינוי כתובת מייל",
      html: `
        <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h1 style="color: #333; text-align: center; margin-bottom: 30px;">אישור שינוי כתובת מייל</h1>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              שלום,
            </p>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              קיבלנו בקשה לשינוי כתובת המייל שלך ל: <strong>${email}</strong>
            </p>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              כדי לאשר את השינוי, לחץ על הכפתור למטה:
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${confirmationUrl}" 
                 style="background-color: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-size: 16px; font-weight: bold; display: inline-block;">
                אשר שינוי מייל
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px; line-height: 1.6;">
              אם לא ביקשת לשנות את כתובת המייל, התעלם מהודעה זו.
            </p>
            
            <p style="color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              קישור זה יפוג תוך 24 שעות מסיבות אבטחה.
            </p>
          </div>
        </div>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailId: emailResponse.data?.id }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error sending email confirmation:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);