
-- מחיקת טבלאות שלא נמצאות בשימוש בקוד

-- מחיקת message_attachments (תלוי ב-tenant_contractor_messages)
DROP TABLE IF EXISTS public.message_attachments CASCADE;

-- מחיקת message_templates
DROP TABLE IF EXISTS public.message_templates CASCADE;

-- מחיקת notification_preferences
DROP TABLE IF EXISTS public.notification_preferences CASCADE;

-- מחיקת tenant_contractor_messages
DROP TABLE IF EXISTS public.tenant_contractor_messages CASCADE;

-- מחיקת tenant_documents
DROP TABLE IF EXISTS public.tenant_documents CASCADE;

-- מחיקת tenant_feedback
DROP TABLE IF EXISTS public.tenant_feedback CASCADE;
