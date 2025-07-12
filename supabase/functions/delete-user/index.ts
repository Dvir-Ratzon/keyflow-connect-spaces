
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🚀 [START] delete-user Edge Function called');
    console.log('📝 [REQUEST] Method:', req.method);
    console.log('📝 [REQUEST] URL:', req.url);
    
    if (req.method !== 'POST') {
      console.error('❌ [ERROR] Invalid method:', req.method);
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { 
          status: 405, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    let requestBody;
    try {
      requestBody = await req.json();
      console.log('📝 [REQUEST] Body received:', requestBody);
    } catch (parseError) {
      console.error('❌ [ERROR] Failed to parse request body:', parseError);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
    
    const { userId } = requestBody;
    console.log('📝 [INPUT] Received deletion request for user ID:', userId);

    if (!userId) {
      console.error('❌ [ERROR] User ID is required but not provided');
      return new Response(
        JSON.stringify({ error: 'User ID is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(userId)) {
      console.error('❌ [ERROR] Invalid UUID format:', userId);
      return new Response(
        JSON.stringify({ error: 'Invalid user ID format' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('✅ [VALIDATION] User ID validation passed');

    // Create admin client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('❌ [ERROR] Missing environment variables:', {
        hasUrl: !!supabaseUrl,
        hasServiceKey: !!supabaseServiceKey
      });
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('✅ [CONFIG] Environment variables validated');
    console.log('📝 [CONFIG] Supabase URL:', supabaseUrl);

    const supabaseAdmin = createClient(
      supabaseUrl,
      supabaseServiceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    console.log('✅ [CLIENT] Supabase admin client created');
    console.log(`🗑️ [DELETE] Attempting to delete user from auth.users: ${userId}`);

    // First, try to delete from profiles table to avoid foreign key issues
    try {
      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (profileError) {
        console.warn('⚠️ [WARNING] Could not delete from profiles table:', profileError);
        // Continue anyway, maybe the profile was already deleted
      } else {
        console.log('✅ [PROFILES] Successfully deleted user from profiles table');
      }
    } catch (profileException) {
      console.warn('⚠️ [WARNING] Exception deleting from profiles:', profileException);
      // Continue anyway
    }

    // Delete user from auth.users
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

    if (error) {
      console.error('❌ [ERROR] Error deleting user from auth:', error);
      console.error('❌ [ERROR] Error details:', {
        message: error.message,
        status: error.status,
        name: error.name
      });
      return new Response(
        JSON.stringify({ 
          error: `Failed to delete user: ${error.message}`, 
          details: error 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log(`✅ [SUCCESS] Successfully deleted user from auth.users: ${userId}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'User deleted successfully', 
        deletedUserId: userId,
        timestamp: new Date().toISOString()
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('❌ [CRITICAL] Unexpected error in delete-user function:', error);
    console.error('❌ [CRITICAL] Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      name: error instanceof Error ? error.name : 'Unknown',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
