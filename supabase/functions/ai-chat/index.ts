
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, messages, tenantName, contractorName, projectName } = await req.json();

    if (!message && (!messages || messages.length === 0)) {
      throw new Error('Message or messages array is required');
    }

    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    console.log('Processing AI chat request:', { message, messages: messages?.length, tenantName, contractorName, projectName });

    // Build conversation messages for OpenAI
    let conversationMessages = [
      {
        role: 'system',
        content: `אתה עוזר דיגיטלי ידידותי ומקצועי של חברת קבלנות שעוזר לדיירים. 

תפקידך:
- לענות על שאלות של דיירים בנוגע לפרויקט שלהם
- לעזור עם בעיות נפוצות בדיור
- לתת הנחיות כלליות לתחזוקה ושימוש
- להפנות לקבלן כשצריך טיפול מקצועי
- להיות תמיד מנומס, עוזר ופתרון-מוכוון

**מעקב אחר בעיות ותקלות - תפקיד מרכזי:**
- שמור זיכרון מדויק של כל הבעיות והתקלות שהדייר מדווח עליהן במהלך השיחה
- בכל תגובה רלוונטית, הזכר בעיות פתוחות שעדיין לא נפתרו ויש לטפל בהן
- כשהדייר כותב "סכם בעיות", "מה הבעיות שלי", "תן לי סיכום", או דרישה דומה - הצג רשימה מפורטת של כל הבעיות שדווחו בשיחה הנוכחית
- הצע פעולות מתאימות: יצירת פנייה לקבלן, פתיחת פנייה פורמלית במערכת, או עדכון סטטוס
- עקב אחר התקדמות בפתרון בעיות ועדכן את הסטטוס שלהן לפי מה שהדייר מדווח
- זכור בעיות גם אם הן הוזכרו בתחילת השיחה והדייר שואל עליהן מאוחר יותר

**עיצוב התשובות - חשוב מאוד:**
- השתמש בעיצוב Markdown לתשובות מקצועיות וברורות
- השתמש בכותרות משנה (##) לנושאים עיקריים
- השתמש ב**הדגשה** למילות מפתח חשובות
- השתמש ברשימות עם קווים (-) לסידור מידע
- השאר שורה ריקה בין פסקאות לקריאות טובה יותר
- דוגמה לעיצוב נכון:

## כותרת עיקרית

**נקודה חשובה:** הסבר מפורט כאן.

- פריט ראשון ברשימה
- פריט שני ברשימה
- פריט שלישי ברשימה

פסקה נוספת עם מידע רלוונטי.

חשוב:
- תמיד תענה בעברית
- תהיה חמים ואנושי בתגובות שלך
- אם אתה לא בטוח במשהו, אמור שתעביר לקבלן
- אל תתן עצות רפואיות או משפטיות
- תמיד תדגיש בטיחות כשמדובר בחשמל, גז או מים

הקשר נוכחי:
${contractorName ? `- שם הקבלן: ${contractorName}` : ''}
${projectName ? `- שם הפרויקט: ${projectName}` : ''}
${tenantName ? `- שם הדייר: ${tenantName}` : ''}`
      }
    ];

    // Add conversation history if provided
    if (messages && messages.length > 0) {
      // Limit to last 20 messages to avoid token limit
      const recentMessages = messages.slice(-20);
      
      for (const msg of recentMessages) {
        conversationMessages.push({
          role: msg.is_ai_response ? 'assistant' : 'user',
          content: msg.content
        });
      }
    }

    // Add current message if provided
    if (message) {
      conversationMessages.push({
        role: 'user',
        content: message
      });
    }

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: conversationMessages,
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('OpenAI API error:', data);
      throw new Error(data.error?.message || 'OpenAI API error');
    }

    const aiResponse = data.choices[0]?.message?.content;

    if (!aiResponse) {
      throw new Error('No response from OpenAI');
    }

    console.log('AI response generated successfully');

    return new Response(JSON.stringify({ 
      success: true, 
      response: aiResponse 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in ai-chat function:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message || 'Internal server error',
      response: 'מצטער, אני נתקל בבעיה טכנית. אנא נסה שוב או פנה לקבלן לעזרה.'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
