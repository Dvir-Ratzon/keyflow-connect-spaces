export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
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
          ip_address: unknown | null
          project_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: unknown | null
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
          ip_address?: unknown | null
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
      message_attachments: {
        Row: {
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          message_id: string
          uploaded_at: string
        }
        Insert: {
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          message_id: string
          uploaded_at?: string
        }
        Update: {
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          message_id?: string
          uploaded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "tenant_contractor_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_templates: {
        Row: {
          category: string | null
          content: string
          contractor_id: string | null
          created_at: string
          id: string
          is_active: boolean | null
          name: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          content: string
          contractor_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          name: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: string
          contractor_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          name?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_templates_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          announcement_notifications: boolean
          created_at: string
          email_notifications: boolean
          id: string
          project_updates: boolean
          push_notifications: boolean
          service_request_updates: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          announcement_notifications?: boolean
          created_at?: string
          email_notifications?: boolean
          id?: string
          project_updates?: boolean
          push_notifications?: boolean
          service_request_updates?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          announcement_notifications?: boolean
          created_at?: string
          email_notifications?: boolean
          id?: string
          project_updates?: boolean
          push_notifications?: boolean
          service_request_updates?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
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
          full_name: string
          id: string
          last_login_at: string | null
          phone: string | null
          preferred_language: string | null
          role: Database["public"]["Enums"]["user_role"]
          timezone: string | null
          updated_at: string | null
        }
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
      tenant_contractor_messages: {
        Row: {
          contractor_id: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          project_id: string
          read_at: string | null
          subject: string | null
          tenant_id: string
          updated_at: string
        }
        Insert: {
          contractor_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          project_id: string
          read_at?: string | null
          subject?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          contractor_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          project_id?: string
          read_at?: string | null
          subject?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_contractor_messages_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_contractor_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_contractor_messages_tenant_id_fkey"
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
          id: string
          project_id: string
          tenant_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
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
          id?: string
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
      tenant_feedback: {
        Row: {
          contractor_id: string | null
          created_at: string
          feedback_text: string | null
          feedback_type: string | null
          id: string
          is_anonymous: boolean | null
          project_id: string | null
          rating: number | null
          service_request_id: string | null
          tenant_id: string | null
        }
        Insert: {
          contractor_id?: string | null
          created_at?: string
          feedback_text?: string | null
          feedback_type?: string | null
          id?: string
          is_anonymous?: boolean | null
          project_id?: string | null
          rating?: number | null
          service_request_id?: string | null
          tenant_id?: string | null
        }
        Update: {
          contractor_id?: string | null
          created_at?: string
          feedback_text?: string | null
          feedback_type?: string | null
          id?: string
          is_anonymous?: boolean | null
          project_id?: string | null
          rating?: number | null
          service_request_id?: string | null
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tenant_feedback_contractor_id_fkey"
            columns: ["contractor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_feedback_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_feedback_service_request_id_fkey"
            columns: ["service_request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_feedback_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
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
          period_start: string
          period_end: string
        }
        Returns: number
      }
      get_active_tenants_count: {
        Args: {
          contractor_uuid: string
          period_start: string
          period_end: string
        }
        Returns: number
      }
      get_contractor_dashboard_stats: {
        Args: { contractor_uuid: string }
        Returns: {
          total_projects: number
          total_tenants: number
          total_service_requests: number
          completed_requests: number
          pending_requests: number
          total_announcements: number
          avg_feedback_rating: number
          total_documents: number
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_monthly_announcements_count: {
        Args: {
          contractor_uuid: string
          period_start: string
          period_end: string
        }
        Returns: number
      }
      get_monthly_service_requests_count: {
        Args: {
          contractor_uuid: string
          period_start: string
          period_end: string
        }
        Returns: number
      }
      get_service_requests_completion_percentage: {
        Args: {
          contractor_uuid: string
          period_start: string
          period_end: string
        }
        Returns: number
      }
      get_tenant_profiles_for_contractor: {
        Args: { contractor_id_param: string; tenant_ids: string[] }
        Returns: {
          id: string
          full_name: string
          email: string
          phone: string
          created_at: string
          role: Database["public"]["Enums"]["user_role"]
          apartment_number: string
        }[]
      }
      is_admin: {
        Args: { user_id: string }
        Returns: boolean
      }
      is_contractor_of_project: {
        Args: { project_id: string }
        Returns: boolean
      }
      is_project_code_valid: {
        Args: { code: string }
        Returns: boolean
      }
      is_user_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      log_activity: {
        Args: {
          p_user_id: string
          p_action: string
          p_entity_type?: string
          p_entity_id?: string
          p_project_id?: string
          p_details?: Json
        }
        Returns: undefined
      }
      process_csv_import: {
        Args: { import_batch_id: string }
        Returns: {
          success_count: number
          error_count: number
        }[]
      }
      update_tenant_apartment_number: {
        Args: { tenant_id: string; new_apartment_number: string }
        Returns: undefined
      }
      validate_project_code: {
        Args: { input_code: string }
        Returns: {
          project_id: string
          contractor_id: string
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

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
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
