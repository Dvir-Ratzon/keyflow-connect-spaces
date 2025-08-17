
-- שלב 4 – חיבור טריגרים קיימים

-- announcements
DROP TRIGGER IF EXISTS trg_announcements_log_activity ON public.announcements;
CREATE TRIGGER trg_announcements_log_activity
AFTER INSERT ON public.announcements
FOR EACH ROW
EXECUTE FUNCTION public.log_announcement_activity();

DROP TRIGGER IF EXISTS trg_announcements_create_activity ON public.announcements;
CREATE TRIGGER trg_announcements_create_activity
AFTER INSERT ON public.announcements
FOR EACH ROW
EXECUTE FUNCTION public.create_announcement_activity();

DROP TRIGGER IF EXISTS trg_announcements_notify ON public.announcements;
CREATE TRIGGER trg_announcements_notify
AFTER INSERT ON public.announcements
FOR EACH ROW
EXECUTE FUNCTION public.notify_new_announcement();


-- service_requests
DROP TRIGGER IF EXISTS trg_service_requests_create_activity_insupd ON public.service_requests;
CREATE TRIGGER trg_service_requests_create_activity_insupd
AFTER INSERT OR UPDATE ON public.service_requests
FOR EACH ROW
EXECUTE FUNCTION public.create_service_request_activity();

DROP TRIGGER IF EXISTS trg_service_requests_log_activity_insupd ON public.service_requests;
CREATE TRIGGER trg_service_requests_log_activity_insupd
AFTER INSERT OR UPDATE ON public.service_requests
FOR EACH ROW
EXECUTE FUNCTION public.log_service_request_activity();

DROP TRIGGER IF EXISTS trg_service_requests_notify_new ON public.service_requests;
CREATE TRIGGER trg_service_requests_notify_new
AFTER INSERT ON public.service_requests
FOR EACH ROW
EXECUTE FUNCTION public.notify_new_service_request();

DROP TRIGGER IF EXISTS trg_service_requests_notify_update ON public.service_requests;
CREATE TRIGGER trg_service_requests_notify_update
AFTER UPDATE ON public.service_requests
FOR EACH ROW
EXECUTE FUNCTION public.notify_service_request_update();


-- service_request_responses
DROP TRIGGER IF EXISTS trg_srr_update_stats ON public.service_request_responses;
CREATE TRIGGER trg_srr_update_stats
AFTER INSERT ON public.service_request_responses
FOR EACH ROW
EXECUTE FUNCTION public.update_service_request_response_stats();

DROP TRIGGER IF EXISTS trg_srr_log_activity ON public.service_request_responses;
CREATE TRIGGER trg_srr_log_activity
AFTER INSERT ON public.service_request_responses
FOR EACH ROW
EXECUTE FUNCTION public.log_response_activity();

DROP TRIGGER IF EXISTS trg_srr_notify ON public.service_request_responses;
CREATE TRIGGER trg_srr_notify
AFTER INSERT ON public.service_request_responses
FOR EACH ROW
EXECUTE FUNCTION public.notify_new_response();


-- chat_messages
DROP TRIGGER IF EXISTS trg_chat_messages_update_last ON public.chat_messages;
CREATE TRIGGER trg_chat_messages_update_last
AFTER INSERT ON public.chat_messages
FOR EACH ROW
EXECUTE FUNCTION public.update_chat_last_message();


-- tenant_documents
DROP TRIGGER IF EXISTS trg_tenant_documents_activity ON public.tenant_documents;
CREATE TRIGGER trg_tenant_documents_activity
AFTER INSERT ON public.tenant_documents
FOR EACH ROW
EXECUTE FUNCTION public.create_document_upload_activity();


-- activity_log
DROP TRIGGER IF EXISTS trg_activity_log_update_login ON public.activity_log;
CREATE TRIGGER trg_activity_log_update_login
AFTER INSERT ON public.activity_log
FOR EACH ROW
EXECUTE FUNCTION public.update_last_login();



-- שלב 5 – אינדקסים וביצועים

-- project_tenants
CREATE INDEX IF NOT EXISTS idx_project_tenants_project_id ON public.project_tenants (project_id);
CREATE INDEX IF NOT EXISTS idx_project_tenants_tenant_id ON public.project_tenants (tenant_id);
CREATE INDEX IF NOT EXISTS idx_project_tenants_project_tenant ON public.project_tenants (project_id, tenant_id);

-- service_requests
CREATE INDEX IF NOT EXISTS idx_service_requests_contractor_id ON public.service_requests (contractor_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_tenant_id ON public.service_requests (tenant_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_project_id ON public.service_requests (project_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_status ON public.service_requests (status);
CREATE INDEX IF NOT EXISTS idx_service_requests_created_at ON public.service_requests (created_at);

-- notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read_created_at ON public.notifications (is_read, created_at DESC);

-- chat_messages
CREATE INDEX IF NOT EXISTS idx_chat_messages_chat_created_at ON public.chat_messages (chat_id, created_at DESC);

-- files tables
CREATE INDEX IF NOT EXISTS idx_announcement_files_announcement_id ON public.announcement_files (announcement_id);
CREATE INDEX IF NOT EXISTS idx_service_request_files_request_id ON public.service_request_files (service_request_id);
CREATE INDEX IF NOT EXISTS idx_chat_message_files_chat_id ON public.chat_message_files (chat_id);
