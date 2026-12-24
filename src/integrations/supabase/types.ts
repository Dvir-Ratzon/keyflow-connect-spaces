export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          ip_address: unknown
          project_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: unknown
          project_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: unknown
          project_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_files: {
        Row: {
          announcement_id: string | null
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          uploaded_at: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          announcement_id?: string | null
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          uploaded_at?: string | null
          uploaded_by?: string | null
        }
        Update: {
          announcement_id?: string | null
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          uploaded_at?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcement_files_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_files_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          attachment_url: string | null
          content: string
          contractor_id: string
          created_at: string | null
          expires_at: string | null
          id: string
          priority: string | null
          project_id: string
          read_count: number | null
          target_tenant_id: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          content: string
          contractor_id: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          priority?: string | null
          project_id: string
          read_count?: number | null
          target_tenant_id?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          attachment_url?: string | null
          content?: string
          contractor_id?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          priority?: string | null
          project_id?: string
          read_count?: number | null
          target_tenant_id?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_target_tenant_id_fkey"
            columns: ["target_tenant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_message_files: {
        Row: {
          chat_id: string
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          message_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          message_id: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          message_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_message_files_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_message_files_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          chat_id: string
          content: string
          created_at: string
          id: string
          is_ai_response: boolean
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          content: string
          created_at?: string
          id?: string
          is_ai_response?: boolean
          read_at?: string | null
          user_id: string
        }
        Update: {
          chat_id?: string
          content?: string
          created_at?: string
          id?: string
          is_ai_response?: boolean
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chats: {
        Row: {
          contractor_id: string
          created_at: string
          id: string
          last_message_at: string | null
          project_id: string
          tenant_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contractor_id: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          project_id: string
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          contractor_id?: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          project_id?: string
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chats_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chats_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chats_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contractor_activities: {
        Row: {
          activity_type: string
          contractor_id: string
          created_at: string | null
          description: string | null
          id: string
          is_viewed: boolean | null
          metadata: Json | null
          project_id: string | null
          related_entity_id: string | null
          related_entity_type: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          contractor_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_viewed?: boolean | null
          metadata?: Json | null
          project_id?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          title: string
        }
        Update: {
          activity_type?: string
          contractor_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_viewed?: boolean | null
          metadata?: Json | null
          project_id?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "contractor_activities_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contractor_activities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contractor_tasks: {
        Row: {
          contractor_id: string
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contractor_id: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
        }
        Update: {
          contractor_id?: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contractor_tasks_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      csv_import_temp: {
        Row: {
          contractor_id: string
          created_at: string | null
          email: string | null
          error_message: string | null
          full_name: string | null
          id: string
          import_status: string | null
          phone: string | null
          project_id: string
          unit_number: string | null
        }
        ComputedFields: never
        Insert: {
          contractor_id: string
          created_at?: string | null
          email?: string | null
          error_message?: string | null
          full_name?: string | null
          id?: string
          import_status?: string | null
          phone?: string | null
          project_id: string
          unit_number?: string | null
        }
        Update: {
          contractor_id?: string
          created_at?: string | null
          email?: string | null
          error_message?: string | null
          full_name?: string | null
          id?: string
          import_status?: string | null
          phone?: string | null
          project_id?: string
          unit_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "csv_import_temp_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "csv_import_temp_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          priority: string | null
          read_at: string | null
          related_id: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          priority?: string | null
          read_at?: string | null
          related_id?: string | null
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          priority?: string | null
          read_at?: string | null
          related_id?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          apartment_number: string | null
          company_address: string | null
          company_description: string | null
          company_email: string | null
          company_logo_url: string | null
          company_name: string | null
          company_phone: string | null
          company_website: string | null
          created_at: string | null
          email: string
          email_pending: string | null
          favicon_url: string | null
          full_name: string
          id: string
          last_login_at: string | null
          phone: string | null
          preferred_language: string | null
          role: Database["public"]["Enums"]["user_role"]
          timezone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          apartment_number?: string | null
          company_address?: string | null
          company_description?: string | null
          company_email?: string | null
          company_logo_url?: string | null
          company_name?: string | null
          company_phone?: string | null
          company_website?: string | null
          created_at?: string | null
          email: string
          email_pending?: string | null
          favicon_url?: string | null
          full_name: string
          id: string
          last_login_at?: string | null
          phone?: string | null
          preferred_language?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          apartment_number?: string | null
          company_address?: string | null
          company_description?: string | null
          company_email?: string | null
          company_logo_url?: string | null
          company_name?: string | null
          company_phone?: string | null
          company_website?: string | null
          created_at?: string | null
          email?: string
          email_pending?: string | null
          favicon_url?: string | null
          full_name?: string
          id?: string
          last_login_at?: string | null
          phone?: string | null
          preferred_language?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      project_codes: {
        Row: {
          code: string
          created_at: string | null
          current_tenants: number | null
          description: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          is_public: boolean | null
          max_tenants: number | null
          project_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          current_tenants?: number | null
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          is_public?: boolean | null
          max_tenants?: number | null
          project_id: string
        }
        Update: {
          code?: string
          created_at?: string | null
          current_tenants?: number | null
          description?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          is_public?: boolean | null
          max_tenants?: number | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_codes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_tenants: {
        Row: {
          id: string
          joined_at: string | null
          project_id: string
          tenant_id: string
          unit_number: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string | null
          project_id: string
          tenant_id: string
          unit_number?: string | null
        }
        Update: {
          id?: string
          joined_at?: string | null
          project_id?: string
          tenant_id?: string
          unit_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_tenants_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_tenants_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          address: string
          contractor_id: string
          created_at: string | null
          description: string | null
          end_date: string | null
          id: string
          name: string
          project_code: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["project_status"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          contractor_id: string
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          project_code?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"] | null
          updated_at?: string | null
        }
        Update: {
          address?: string
          contractor_id?: string
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          project_code?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      security_audit: {
        Row: {
          created_at: string | null
          event_details: Json | null
          event_type: string
          id: string
          ip_address: unknown
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_details?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_details?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      service_request_files: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          service_request_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          service_request_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          service_request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_request_files_service_request_id_fkey"
            columns: ["service_request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      service_request_response_files: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          response_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          response_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          response_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_request_response_files_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "service_request_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      service_request_responses: {
        Row: {
          created_at: string
          id: string
          is_internal: boolean
          is_tenant_visible: boolean
          message: string
          service_request_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_internal?: boolean
          is_tenant_visible?: boolean
          message: string
          service_request_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_internal?: boolean
          is_tenant_visible?: boolean
          message?: string
          service_request_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_request_responses_service_request_id_fkey"
            columns: ["service_request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_request_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_requests: {
        Row: {
          actual_completion_date: string | null
          actual_cost: number | null
          assigned_to: string | null
          category: string
          completed_at: string | null
          completion_notes: string | null
          contractor_id: string
          cost_estimate: number | null
          created_at: string | null
          description: string
          estimated_completion_date: string | null
          id: string
          image_url: string | null
          internal_notes: string | null
          last_response_at: string | null
          priority:
            | Database["public"]["Enums"]["service_request_priority"]
            | null
          project_id: string
          response_count: number | null
          satisfaction_rating: number | null
          scheduled_date: string | null
          status: Database["public"]["Enums"]["service_request_status"] | null
          tenant_id: string
          tenant_notes: string | null
          title: string
          updated_at: string | null
          urgency_level: number | null
        }
        ComputedFields: never
        Insert: {
          actual_completion_date?: string | null
          actual_cost?: number | null
          assigned_to?: string | null
          category?: string
          completed_at?: string | null
          completion_notes?: string | null
          contractor_id: string
          cost_estimate?: number | null
          created_at?: string | null
          description: string
          estimated_completion_date?: string | null
          id?: string
          image_url?: string | null
          internal_notes?: string | null
          last_response_at?: string | null
          priority?:
            | Database["public"]["Enums"]["service_request_priority"]
            | null
          project_id: string
          response_count?: number | null
          satisfaction_rating?: number | null
          scheduled_date?: string | null
          status?: Database["public"]["Enums"]["service_request_status"] | null
          tenant_id: string
          tenant_notes?: string | null
          title: string
          updated_at?: string | null
          urgency_level?: number | null
        }
        Update: {
          actual_completion_date?: string | null
          actual_cost?: number | null
          assigned_to?: string | null
          category?: string
          completed_at?: string | null
          completion_notes?: string | null
          contractor_id?: string
          cost_estimate?: number | null
          created_at?: string | null
          description?: string
          estimated_completion_date?: string | null
          id?: string
          image_url?: string | null
          internal_notes?: string | null
          last_response_at?: string | null
          priority?:
            | Database["public"]["Enums"]["service_request_priority"]
            | null
          project_id?: string
          response_count?: number | null
          satisfaction_rating?: number | null
          scheduled_date?: string | null
          status?: Database["public"]["Enums"]["service_request_status"] | null
          tenant_id?: string
          tenant_notes?: string | null
          title?: string
          updated_at?: string | null
          urgency_level?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_documents: {
        Row: {
          created_at: string
          description: string | null
          file_size: number | null
          file_type: string | null
          file_url: string
          folder_name: string
          id: string
          original_filename: string | null
          project_id: string
          tenant_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url: string
          folder_name?: string
          id?: string
          original_filename?: string | null
          project_id: string
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          folder_name?: string
          id?: string
          original_filename?: string | null
          project_id?: string
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_documents_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_folders: {
        Row: {
          created_at: string
          id: string
          name: string
          project_id: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          project_id: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          project_id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_folders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_csv_import_temp: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      cleanup_old_csv_imports: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      delete_project_cascade: {
        Args: { project_id_param: string }
        Returns: Json
      }
      delete_tenant_cascade: {
        Args: { project_id_param: string; tenant_id_param: string }
        Returns: Json
      }
      ensure_default_tenant_folders: {
        Args: { project_uuid: string; tenant_uuid: string }
        Returns: undefined
      }
      generate_access_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_project_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_active_projects_count: {
        Args: {
          contractor_uuid: string
          period_end: string
          period_start: string
        }
        Returns: number
      }
      get_active_tenants_count: {
        Args: {
          contractor_uuid: string
          period_end: string
          period_start: string
        }
        Returns: number
      }
      get_contractor_dashboard_stats: {
        Args: { contractor_uuid: string }
        Returns: {
          avg_feedback_rating: number
          completed_requests: number
          pending_requests: number
          total_announcements: number
          total_documents: number
          total_projects: number
          total_service_requests: number
          total_tenants: number
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_monthly_announcements_count: {
        Args: {
          contractor_uuid: string
          period_end: string
          period_start: string
        }
        Returns: number
      }
      get_monthly_service_requests_count: {
        Args: {
          contractor_uuid: string
          period_end: string
          period_start: string
        }
        Returns: number
      }
      get_service_requests_completion_percentage: {
        Args: {
          contractor_uuid: string
          period_end: string
          period_start: string
        }
        Returns: number
      }
      get_tenant_profiles_for_contractor: {
        Args: { contractor_id_param: string; tenant_ids: string[] }
        Returns: {
          apartment_number: string
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string
          role: Database["public"]["Enums"]["user_role"]
        }[]
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      is_contractor_of_project: {
        Args: { project_id: string }
        Returns: boolean
      }
      is_project_code_valid: { Args: { code: string }; Returns: boolean }
      is_user_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      log_activity: {
        Args: {
          p_action: string
          p_details?: Json
          p_entity_id?: string
          p_entity_type?: string
          p_project_id?: string
          p_user_id: string
        }
        Returns: undefined
      }
      process_csv_import: {
        Args: { import_batch_id: string }
        Returns: {
          error_count: number
          success_count: number
        }[]
      }
      update_tenant_apartment_number: {
        Args: { new_apartment_number: string; tenant_id: string }
        Returns: undefined
      }
      validate_project_code: {
        Args: { input_code: string }
        Returns: {
          contractor_id: string
          project_id: string
          project_name: string
        }[]
      }
      validate_project_code_secure: {
        Args: { input_code: string }
        Returns: {
          contractor_id: string
          project_id: string
          project_name: string
        }[]
      }
    }
    Enums: {
      project_status: "planning" | "active" | "completed" | "paused"
      service_request_priority: "low" | "medium" | "high" | "urgent"
      service_request_status:
        | "pending"
        | "in_progress"
        | "completed"
        | "cancelled"
      task_status: "To Do" | "In Progress" | "Done"
      user_role: "admin" | "contractor" | "tenant"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      project_status: ["planning", "active", "completed", "paused"],
      service_request_priority: ["low", "medium", "high", "urgent"],
      service_request_status: [
        "pending",
        "in_progress",
        "completed",
        "cancelled",
      ],
      task_status: ["To Do", "In Progress", "Done"],
      user_role: ["admin", "contractor", "tenant"],
    },
  },
} as const
