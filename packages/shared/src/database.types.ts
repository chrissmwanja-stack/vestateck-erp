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
      access_requests: {
        Row: {
          access_level: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          id: string
          justification: string | null
          requested_by: string
          resource: string
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          access_level?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_notes?: string | null
          id?: string
          justification?: string | null
          requested_by: string
          resource: string
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          access_level?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_notes?: string | null
          id?: string
          justification?: string | null
          requested_by?: string
          resource?: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      account_categories: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_period_events: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          id: string
          new_status: string | null
          note: string | null
          period_end: string | null
          period_id: string | null
          period_start: string | null
          previous_status: string | null
          tenant_id: string
        }
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          id?: string
          new_status?: string | null
          note?: string | null
          period_end?: string | null
          period_id?: string | null
          period_start?: string | null
          previous_status?: string | null
          tenant_id: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          id?: string
          new_status?: string | null
          note?: string | null
          period_end?: string | null
          period_id?: string | null
          period_start?: string | null
          previous_status?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_period_events_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "accounting_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounting_period_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_periods: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          created_at: string
          id: string
          period_end: string
          period_start: string
          status: string
          tenant_id: string
        }
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          id?: string
          period_end: string
          period_start: string
          status?: string
          tenant_id: string
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          id?: string
          period_end?: string
          period_start?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_periods_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_policies: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          description: string
          effective_from: string
          id: string
          name: string
          status: string
          tenant_id: string
          updated_at: string
          version: number
          withdrawn_reason: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          effective_from: string
          id?: string
          name: string
          status?: string
          tenant_id: string
          updated_at?: string
          version: number
          withdrawn_reason?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          effective_from?: string
          id?: string
          name?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          version?: number
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounting_policies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_setting_definitions: {
        Row: {
          allowed_values: string[]
          created_at: string
          default_value: string
          description: string
          implemented_values: string[]
          key: string
          label: string
          requires_legal_review: boolean
        }
        Insert: {
          allowed_values: string[]
          created_at?: string
          default_value: string
          description: string
          implemented_values: string[]
          key: string
          label: string
          requires_legal_review?: boolean
        }
        Update: {
          allowed_values?: string[]
          created_at?: string
          default_value?: string
          description?: string
          implemented_values?: string[]
          key?: string
          label?: string
          requires_legal_review?: boolean
        }
        Relationships: []
      }
      accounts: {
        Row: {
          account_code: string
          account_type: string
          address: string | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_branch: string | null
          bank_name: string | null
          business_registration_number: string | null
          category_id: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          id: string
          is_active: boolean
          license_expiry: string | null
          license_number: string | null
          name: string
          swift_code: string | null
          tax_id: string | null
          tenant_id: string
          updated_at: string
        }
        Insert: {
          account_code: string
          account_type: string
          address?: string | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_branch?: string | null
          bank_name?: string | null
          business_registration_number?: string | null
          category_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          license_expiry?: string | null
          license_number?: string | null
          name: string
          swift_code?: string | null
          tax_id?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          account_code?: string
          account_type?: string
          address?: string | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_branch?: string | null
          bank_name?: string | null
          business_registration_number?: string | null
          category_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          license_expiry?: string | null
          license_number?: string | null
          name?: string
          swift_code?: string | null
          tax_id?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "account_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      advance_payment_applications: {
        Row: {
          advance_payment_id: string
          applied_amount: number
          applied_at: string
          applied_by: string
          id: string
          reference_id: string
          reference_type: string
        }
        Insert: {
          advance_payment_id: string
          applied_amount: number
          applied_at?: string
          applied_by?: string
          id?: string
          reference_id: string
          reference_type: string
        }
        Update: {
          advance_payment_id?: string
          applied_amount?: number
          applied_at?: string
          applied_by?: string
          id?: string
          reference_id?: string
          reference_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "advance_payment_applications_advance_payment_id_fkey"
            columns: ["advance_payment_id"]
            isOneToOne: false
            referencedRelation: "advance_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_payment_applications_advance_payment_id_fkey"
            columns: ["advance_payment_id"]
            isOneToOne: false
            referencedRelation: "v_advance_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_payment_applications_applied_by_fkey"
            columns: ["applied_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      advance_payments: {
        Row: {
          account_id: string
          amount: number
          bank_account: string | null
          created_at: string
          currency: string
          description: string | null
          direction: string
          id: string
          payment_date: string
          payment_method: string
          recorded_by: string
          tenant_id: string
        }
        Insert: {
          account_id: string
          amount: number
          bank_account?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          direction: string
          id?: string
          payment_date: string
          payment_method: string
          recorded_by?: string
          tenant_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          bank_account?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          direction?: string
          id?: string
          payment_date?: string
          payment_method?: string
          recorded_by?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "advance_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "advance_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "advance_payments_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_payments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      app_users: {
        Row: {
          created_at: string
          department_id: string | null
          email: string
          id: string
          is_company_admin: boolean
          is_platform_admin: boolean
          name: string
          role_title: string | null
          tenant_id: string
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          email: string
          id: string
          is_company_admin?: boolean
          is_platform_admin?: boolean
          name: string
          role_title?: string | null
          tenant_id: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          email?: string
          id?: string
          is_company_admin?: boolean
          is_platform_admin?: boolean
          name?: string
          role_title?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_users_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_users_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_actions: {
        Row: {
          acted_at: string
          acted_on_behalf_of: string | null
          actor_id: string | null
          approver_id: string
          comment: string | null
          decision: string
          effective_user_id: string | null
          id: string
          impersonation_session_id: string | null
          invoice_request_id: string | null
          request_id: string | null
          workflow_stage_id: string
        }
        Insert: {
          acted_at?: string
          acted_on_behalf_of?: string | null
          actor_id?: string | null
          approver_id: string
          comment?: string | null
          decision: string
          effective_user_id?: string | null
          id?: string
          impersonation_session_id?: string | null
          invoice_request_id?: string | null
          request_id?: string | null
          workflow_stage_id: string
        }
        Update: {
          acted_at?: string
          acted_on_behalf_of?: string | null
          actor_id?: string | null
          approver_id?: string
          comment?: string | null
          decision?: string
          effective_user_id?: string | null
          id?: string
          impersonation_session_id?: string | null
          invoice_request_id?: string | null
          request_id?: string | null
          workflow_stage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "approval_actions_acted_on_behalf_of_fkey"
            columns: ["acted_on_behalf_of"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_actions_approver_id_fkey"
            columns: ["approver_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_actions_impersonation_session_id_fkey"
            columns: ["impersonation_session_id"]
            isOneToOne: false
            referencedRelation: "impersonation_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_actions_invoice_request_id_fkey"
            columns: ["invoice_request_id"]
            isOneToOne: false
            referencedRelation: "invoice_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_actions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_actions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["request_id"]
          },
          {
            foreignKeyName: "approval_actions_workflow_stage_id_fkey"
            columns: ["workflow_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_assignments: {
        Row: {
          created_at: string
          id: string
          scope_id: string | null
          scope_type: string
          tenant_id: string
          threshold_max: number | null
          user_id: string
          workflow_stage_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          scope_id?: string | null
          scope_type?: string
          tenant_id: string
          threshold_max?: number | null
          user_id: string
          workflow_stage_id: string
        }
        Update: {
          created_at?: string
          id?: string
          scope_id?: string | null
          scope_type?: string
          tenant_id?: string
          threshold_max?: number | null
          user_id?: string
          workflow_stage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "approval_assignments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_assignments_workflow_stage_id_fkey"
            columns: ["workflow_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_delegations: {
        Row: {
          created_at: string
          delegate_user_id: string
          delegator_user_id: string
          ends_at: string
          id: string
          starts_at: string
          status: string
          tenant_id: string
          workflow_stage_id: string | null
        }
        Insert: {
          created_at?: string
          delegate_user_id: string
          delegator_user_id: string
          ends_at: string
          id?: string
          starts_at?: string
          status?: string
          tenant_id: string
          workflow_stage_id?: string | null
        }
        Update: {
          created_at?: string
          delegate_user_id?: string
          delegator_user_id?: string
          ends_at?: string
          id?: string
          starts_at?: string
          status?: string
          tenant_id?: string
          workflow_stage_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "approval_delegations_delegate_user_id_fkey"
            columns: ["delegate_user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_delegations_delegator_user_id_fkey"
            columns: ["delegator_user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_delegations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_delegations_workflow_stage_id_fkey"
            columns: ["workflow_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_assignments: {
        Row: {
          asset_id: string
          assigned_at: string
          assigned_by: string | null
          assigned_to: string
          id: string
          notes: string | null
          returned_at: string | null
          tenant_id: string
        }
        Insert: {
          asset_id: string
          assigned_at?: string
          assigned_by?: string | null
          assigned_to: string
          id?: string
          notes?: string | null
          returned_at?: string | null
          tenant_id: string
        }
        Update: {
          asset_id?: string
          assigned_at?: string
          assigned_by?: string | null
          assigned_to?: string
          id?: string
          notes?: string | null
          returned_at?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_assignments_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_assignments_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_assignments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_requests: {
        Row: {
          asset_type: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          fulfilled_asset_id: string | null
          fulfilled_assignment_id: string | null
          id: string
          item_description: string
          justification: string | null
          requested_by: string
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          asset_type: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_notes?: string | null
          fulfilled_asset_id?: string | null
          fulfilled_assignment_id?: string | null
          id?: string
          item_description: string
          justification?: string | null
          requested_by: string
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          asset_type?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_notes?: string | null
          fulfilled_asset_id?: string | null
          fulfilled_assignment_id?: string | null
          id?: string
          item_description?: string
          justification?: string | null
          requested_by?: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_requests_fulfilled_asset_id_fkey"
            columns: ["fulfilled_asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_requests_fulfilled_assignment_id_fkey"
            columns: ["fulfilled_assignment_id"]
            isOneToOne: false
            referencedRelation: "asset_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          asset_tag: string | null
          category: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          purchase_cost: number | null
          purchase_date: string | null
          serial_number: string | null
          status: string
          tenant_id: string
          type: string
          updated_at: string
          vendor: string | null
        }
        Insert: {
          asset_tag?: string | null
          category?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          purchase_cost?: number | null
          purchase_date?: string | null
          serial_number?: string | null
          status?: string
          tenant_id: string
          type: string
          updated_at?: string
          vendor?: string | null
        }
        Update: {
          asset_tag?: string | null
          category?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          purchase_cost?: number | null
          purchase_date?: string | null
          serial_number?: string | null
          status?: string
          tenant_id?: string
          type?: string
          updated_at?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_adjustment_events: {
        Row: {
          actor_id: string
          actor_name: string | null
          adjustment_id: string
          created_at: string
          event: string
          id: string
          note: string | null
          tenant_id: string
        }
        Insert: {
          actor_id?: string
          actor_name?: string | null
          adjustment_id: string
          created_at?: string
          event: string
          id?: string
          note?: string | null
          tenant_id: string
        }
        Update: {
          actor_id?: string
          actor_name?: string | null
          adjustment_id?: string
          created_at?: string
          event?: string
          id?: string
          note?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_adjustment_events_adjustment_id_fkey"
            columns: ["adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_exceptions"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustment_events_adjustment_id_fkey"
            columns: ["adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_register"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustment_events_adjustment_id_fkey"
            columns: ["adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_unusual_accounts"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustment_events_adjustment_id_fkey"
            columns: ["adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustment_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_adjustment_usual_accounts: {
        Row: {
          created_at: string
          created_by: string
          gl_account_id: string
          id: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string
          gl_account_id: string
          id?: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          gl_account_id?: string
          id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_adjustment_usual_accounts_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustment_usual_accounts_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "bank_adjustment_usual_accounts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_adjustments: {
        Row: {
          amount: number
          approval_mode: string | null
          bank_account: string
          bank_statement_line_id: string
          counter_account_id: string
          created_at: string
          created_by: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          direction: string
          id: string
          journal_entry_id: string | null
          kind: string
          reason: string
          rejection_reason: string | null
          reversal_journal_entry_id: string | null
          reversal_reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          reverses_adjustment_id: string | null
          reworked_from: string | null
          self_approved: boolean
          statement_date: string
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          approval_mode?: string | null
          bank_account: string
          bank_statement_line_id: string
          counter_account_id: string
          created_at?: string
          created_by?: string
          currency: string
          decided_at?: string | null
          decided_by?: string | null
          direction: string
          id?: string
          journal_entry_id?: string | null
          kind?: string
          reason: string
          rejection_reason?: string | null
          reversal_journal_entry_id?: string | null
          reversal_reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          reverses_adjustment_id?: string | null
          reworked_from?: string | null
          self_approved?: boolean
          statement_date: string
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          approval_mode?: string | null
          bank_account?: string
          bank_statement_line_id?: string
          counter_account_id?: string
          created_at?: string
          created_by?: string
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          direction?: string
          id?: string
          journal_entry_id?: string | null
          kind?: string
          reason?: string
          rejection_reason?: string | null
          reversal_journal_entry_id?: string | null
          reversal_reason?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          reverses_adjustment_id?: string | null
          reworked_from?: string | null
          self_approved?: boolean
          statement_date?: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "bank_statement_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "v_bank_possible_double_entries"
            referencedColumns: ["statement_line_id"]
          },
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "v_bank_statement_unmatched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_counter_account_id_fkey"
            columns: ["counter_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_counter_account_id_fkey"
            columns: ["counter_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "bank_adjustments_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reversal_journal_entry_id_fkey"
            columns: ["reversal_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_exceptions"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_register"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_unusual_accounts"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_exceptions"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_register"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_unusual_accounts"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_reconciliations: {
        Row: {
          bank_adjustment_id: string | null
          bank_statement_line_id: string
          cash_bank_transaction_id: string | null
          commission_transfer_id: string | null
          id: string
          match_type: string
          matched_at: string
          matched_by: string | null
          settlement_id: string | null
          tenant_id: string
          transfer_side: string | null
          variance: number
        }
        Insert: {
          bank_adjustment_id?: string | null
          bank_statement_line_id: string
          cash_bank_transaction_id?: string | null
          commission_transfer_id?: string | null
          id?: string
          match_type?: string
          matched_at?: string
          matched_by?: string | null
          settlement_id?: string | null
          tenant_id: string
          transfer_side?: string | null
          variance?: number
        }
        Update: {
          bank_adjustment_id?: string | null
          bank_statement_line_id?: string
          cash_bank_transaction_id?: string | null
          commission_transfer_id?: string | null
          id?: string
          match_type?: string
          matched_at?: string
          matched_by?: string | null
          settlement_id?: string | null
          tenant_id?: string
          transfer_side?: string | null
          variance?: number
        }
        Relationships: [
          {
            foreignKeyName: "bank_reconciliations_bank_adjustment_id_fkey"
            columns: ["bank_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_exceptions"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_reconciliations_bank_adjustment_id_fkey"
            columns: ["bank_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_register"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_reconciliations_bank_adjustment_id_fkey"
            columns: ["bank_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_unusual_accounts"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_reconciliations_bank_adjustment_id_fkey"
            columns: ["bank_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: true
            referencedRelation: "bank_statement_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: true
            referencedRelation: "v_bank_possible_double_entries"
            referencedColumns: ["statement_line_id"]
          },
          {
            foreignKeyName: "bank_reconciliations_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: true
            referencedRelation: "v_bank_statement_unmatched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_cash_bank_transaction_id_fkey"
            columns: ["cash_bank_transaction_id"]
            isOneToOne: true
            referencedRelation: "cash_bank_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_cash_bank_transaction_id_fkey"
            columns: ["cash_bank_transaction_id"]
            isOneToOne: true
            referencedRelation: "v_cash_bank_unmatched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_commission_transfer_id_fkey"
            columns: ["commission_transfer_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_transfers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_settlement_id_fkey"
            columns: ["settlement_id"]
            isOneToOne: true
            referencedRelation: "fin_settlements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_statement_lines: {
        Row: {
          amount: number
          bank_account: string
          currency: string
          description: string | null
          id: string
          import_batch_id: string | null
          imported_at: string
          imported_by: string | null
          reference: string | null
          statement_date: string
          tenant_id: string
        }
        Insert: {
          amount: number
          bank_account: string
          currency: string
          description?: string | null
          id?: string
          import_batch_id?: string | null
          imported_at?: string
          imported_by?: string | null
          reference?: string | null
          statement_date: string
          tenant_id: string
        }
        Update: {
          amount?: number
          bank_account?: string
          currency?: string
          description?: string | null
          id?: string
          import_batch_id?: string | null
          imported_at?: string
          imported_by?: string | null
          reference?: string | null
          statement_date?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_statement_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_activities: {
        Row: {
          activity_date: string
          client_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          subject: string
          tenant_id: string
          type: string
        }
        Insert: {
          activity_date?: string
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          subject: string
          tenant_id: string
          type?: string
        }
        Update: {
          activity_date?: string
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          subject?: string
          tenant_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_activities_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bd_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_activities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_activities_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_client_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_client_categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_clients: {
        Row: {
          category_id: string | null
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          industry: string | null
          is_active: boolean
          name: string
          phone: string | null
          tenant_id: string
          updated_at: string
          website: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          industry?: string | null
          is_active?: boolean
          name: string
          phone?: string | null
          tenant_id: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          industry?: string | null
          is_active?: boolean
          name?: string
          phone?: string | null
          tenant_id?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bd_clients_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "bd_client_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_clients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_clients_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_contacts: {
        Row: {
          client_id: string
          created_at: string
          email: string | null
          first_name: string
          id: string
          is_primary: boolean
          last_name: string
          phone: string | null
          position: string | null
          tenant_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          email?: string | null
          first_name: string
          id?: string
          is_primary?: boolean
          last_name: string
          phone?: string | null
          position?: string | null
          tenant_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          email?: string | null
          first_name?: string
          id?: string
          is_primary?: boolean
          last_name?: string
          phone?: string | null
          position?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_contacts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bd_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_contacts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_lead_sources: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_lead_sources_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_lead_statuses: {
        Row: {
          color: string
          id: string
          is_active: boolean
          label: string
          order_index: number
          status: string
          tenant_id: string
        }
        Insert: {
          color?: string
          id?: string
          is_active?: boolean
          label: string
          order_index?: number
          status: string
          tenant_id: string
        }
        Update: {
          color?: string
          id?: string
          is_active?: boolean
          label?: string
          order_index?: number
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_lead_statuses_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_leads: {
        Row: {
          company_name: string
          contact_name: string
          converted_opportunity_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          email: string | null
          estimated_value: number | null
          id: string
          lead_no: string | null
          notes: string | null
          phone: string | null
          source_id: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          company_name: string
          contact_name: string
          converted_opportunity_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          email?: string | null
          estimated_value?: number | null
          id?: string
          lead_no?: string | null
          notes?: string | null
          phone?: string | null
          source_id?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          company_name?: string
          contact_name?: string
          converted_opportunity_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          email?: string | null
          estimated_value?: number | null
          id?: string
          lead_no?: string | null
          notes?: string | null
          phone?: string | null
          source_id?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_leads_converted_opportunity_fk"
            columns: ["converted_opportunity_id"]
            isOneToOne: false
            referencedRelation: "bd_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_leads_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_leads_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "bd_lead_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_leads_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_opportunities: {
        Row: {
          client_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          estimated_value: number | null
          expected_close_date: string | null
          id: string
          lead_id: string | null
          lost_reason: string | null
          opportunity_no: string | null
          probability: number | null
          stage: string
          tenant_id: string
          title: string
          updated_at: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          estimated_value?: number | null
          expected_close_date?: string | null
          id?: string
          lead_id?: string | null
          lost_reason?: string | null
          opportunity_no?: string | null
          probability?: number | null
          stage?: string
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          estimated_value?: number | null
          expected_close_date?: string | null
          id?: string
          lead_id?: string | null
          lost_reason?: string | null
          opportunity_no?: string | null
          probability?: number | null
          stage?: string
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_opportunities_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bd_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_opportunities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_opportunities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "bd_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_opportunities_tenant_id_stage_fkey"
            columns: ["tenant_id", "stage"]
            isOneToOne: false
            referencedRelation: "bd_opportunity_stages"
            referencedColumns: ["tenant_id", "stage"]
          },
        ]
      }
      bd_opportunity_stages: {
        Row: {
          color: string
          id: string
          is_active: boolean
          label: string
          order_index: number
          probability_default: number
          stage: string
          tenant_id: string
        }
        Insert: {
          color?: string
          id?: string
          is_active?: boolean
          label: string
          order_index?: number
          probability_default?: number
          stage: string
          tenant_id: string
        }
        Update: {
          color?: string
          id?: string
          is_active?: boolean
          label?: string
          order_index?: number
          probability_default?: number
          stage?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_opportunity_stages_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_proposal_statuses: {
        Row: {
          color: string
          id: string
          is_active: boolean
          label: string
          order_index: number
          status: string
          tenant_id: string
        }
        Insert: {
          color?: string
          id?: string
          is_active?: boolean
          label: string
          order_index?: number
          status: string
          tenant_id: string
        }
        Update: {
          color?: string
          id?: string
          is_active?: boolean
          label?: string
          order_index?: number
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_proposal_statuses_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_proposal_templates: {
        Row: {
          content: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_proposal_templates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_proposal_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_proposal_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_proposals: {
        Row: {
          client_id: string | null
          content: string | null
          created_at: string
          created_by: string | null
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          id: string
          opportunity_id: string | null
          proposal_no: string | null
          status: string
          tenant_id: string
          title: string
          total_value: number
          type_id: string | null
          updated_at: string
          valid_until: string | null
          version: number
        }
        Insert: {
          client_id?: string | null
          content?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_notes?: string | null
          id?: string
          opportunity_id?: string | null
          proposal_no?: string | null
          status?: string
          tenant_id: string
          title: string
          total_value: number
          type_id?: string | null
          updated_at?: string
          valid_until?: string | null
          version?: number
        }
        Update: {
          client_id?: string | null
          content?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_notes?: string | null
          id?: string
          opportunity_id?: string | null
          proposal_no?: string | null
          status?: string
          tenant_id?: string
          title?: string
          total_value?: number
          type_id?: string | null
          updated_at?: string
          valid_until?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "bd_proposals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bd_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_proposals_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_proposals_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_proposals_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "bd_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_proposals_tenant_id_status_fkey"
            columns: ["tenant_id", "status"]
            isOneToOne: false
            referencedRelation: "bd_proposal_statuses"
            referencedColumns: ["tenant_id", "status"]
          },
          {
            foreignKeyName: "bd_proposals_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "bd_proposal_types"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_tender_submissions: {
        Row: {
          created_at: string
          id: string
          note: string | null
          submission_ref: string | null
          submitted_at: string
          submitted_by: string
          tenant_id: string
          tender_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          submission_ref?: string | null
          submitted_at?: string
          submitted_by: string
          tenant_id: string
          tender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          submission_ref?: string | null
          submitted_at?: string
          submitted_by?: string
          tenant_id?: string
          tender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_tender_submissions_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_tender_submissions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_tender_submissions_tender_id_fkey"
            columns: ["tender_id"]
            isOneToOne: true
            referencedRelation: "bd_tenders"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_tender_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_tender_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bd_tenders: {
        Row: {
          client_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          estimated_value: number | null
          id: string
          portal_url: string | null
          status: string
          submission_deadline: string | null
          tenant_id: string
          tender_no: string | null
          title: string
          type_id: string | null
          updated_at: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          estimated_value?: number | null
          id?: string
          portal_url?: string | null
          status?: string
          submission_deadline?: string | null
          tenant_id: string
          tender_no?: string | null
          title: string
          type_id?: string | null
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          estimated_value?: number | null
          id?: string
          portal_url?: string | null
          status?: string
          submission_deadline?: string | null
          tenant_id?: string
          tender_no?: string | null
          title?: string
          type_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bd_tenders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bd_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_tenders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_tenders_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bd_tenders_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "bd_tender_types"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_bank_transactions: {
        Row: {
          amount: number
          bank_account: string | null
          created_at: string
          currency: string
          description: string | null
          id: string
          payment_method: string
          recorded_by: string
          reference_id: string
          reference_type: string
          tenant_id: string
          transaction_date: string
          transaction_type: string
        }
        Insert: {
          amount: number
          bank_account?: string | null
          created_at?: string
          currency: string
          description?: string | null
          id?: string
          payment_method: string
          recorded_by?: string
          reference_id: string
          reference_type: string
          tenant_id: string
          transaction_date: string
          transaction_type: string
        }
        Update: {
          amount?: number
          bank_account?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          payment_method?: string
          recorded_by?: string
          reference_id?: string
          reference_type?: string
          tenant_id?: string
          transaction_date?: string
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_bank_transactions_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_bank_transactions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      company_accounting_setting_events: {
        Row: {
          actor: string | null
          at: string
          detail: Json
          event: string
          id: string
          setting_id: string
          setting_key: string
          tenant_id: string
        }
        Insert: {
          actor?: string | null
          at?: string
          detail?: Json
          event: string
          id?: string
          setting_id: string
          setting_key: string
          tenant_id: string
        }
        Update: {
          actor?: string | null
          at?: string
          detail?: Json
          event?: string
          id?: string
          setting_id?: string
          setting_key?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_accounting_setting_events_setting_fk"
            columns: ["tenant_id", "setting_id"]
            isOneToOne: false
            referencedRelation: "company_accounting_settings"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "company_accounting_setting_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      company_accounting_settings: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          effective_from: string
          id: string
          rationale: string
          review_reference: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_name: string | null
          setting_key: string
          status: string
          tenant_id: string
          updated_at: string
          value: string
          withdrawn_reason: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          effective_from: string
          id?: string
          rationale: string
          review_reference?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_name?: string | null
          setting_key: string
          status?: string
          tenant_id: string
          updated_at?: string
          value: string
          withdrawn_reason?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          effective_from?: string
          id?: string
          rationale?: string
          review_reference?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_name?: string | null
          setting_key?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          value?: string
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_accounting_settings_setting_key_fkey"
            columns: ["setting_key"]
            isOneToOne: false
            referencedRelation: "accounting_setting_definitions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "company_accounting_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      cost_centers: {
        Row: {
          budget_amount: number | null
          created_at: string
          id: string
          name: string
          project_code: string | null
          tenant_id: string
        }
        Insert: {
          budget_amount?: number | null
          created_at?: string
          id?: string
          name: string
          project_code?: string | null
          tenant_id: string
        }
        Update: {
          budget_amount?: number | null
          created_at?: string
          id?: string
          name?: string
          project_code?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cost_centers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          parent_department_id: string | null
          tenant_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          parent_department_id?: string | null
          tenant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          parent_department_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_parent_department_id_fkey"
            columns: ["parent_department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "departments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      doc_sequences: {
        Row: {
          doc_type: string
          last_number: number
          tenant_id: string
          year: string
        }
        Insert: {
          doc_type: string
          last_number?: number
          tenant_id: string
          year: string
        }
        Update: {
          doc_type?: string
          last_number?: number
          tenant_id?: string
          year?: string
        }
        Relationships: [
          {
            foreignKeyName: "doc_sequences_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          bucket: string
          byte_size: number
          content_hash: string
          created_at: string
          created_by: string | null
          doc_kind: string
          entity_id: string
          entity_type: string
          file_name: string
          id: string
          mime_type: string
          path: string
          template_code: string | null
          template_version: number | null
          tenant_id: string
        }
        Insert: {
          bucket: string
          byte_size: number
          content_hash: string
          created_at?: string
          created_by?: string | null
          doc_kind?: string
          entity_id: string
          entity_type: string
          file_name: string
          id?: string
          mime_type?: string
          path: string
          template_code?: string | null
          template_version?: number | null
          tenant_id: string
        }
        Update: {
          bucket?: string
          byte_size?: number
          content_hash?: string
          created_at?: string
          created_by?: string | null
          doc_kind?: string
          entity_id?: string
          entity_type?: string
          file_name?: string
          id?: string
          mime_type?: string
          path?: string
          template_code?: string | null
          template_version?: number | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      expenditure_slips: {
        Row: {
          amount: number
          cost_center_id: string
          created_at: string
          currency: string
          id: string
          organization_id: string | null
          payee_name: string
          petty_cash_float_id: string | null
          purpose: string
          recorded_by: string
          slip_date: string
          slip_number: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          cost_center_id: string
          created_at?: string
          currency?: string
          id?: string
          organization_id?: string | null
          payee_name: string
          petty_cash_float_id?: string | null
          purpose: string
          recorded_by?: string
          slip_date: string
          slip_number: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          cost_center_id?: string
          created_at?: string
          currency?: string
          id?: string
          organization_id?: string | null
          payee_name?: string
          petty_cash_float_id?: string | null
          purpose?: string
          recorded_by?: string
          slip_date?: string
          slip_number?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenditure_slips_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenditure_slips_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenditure_slips_petty_cash_float_id_fkey"
            columns: ["petty_cash_float_id"]
            isOneToOne: false
            referencedRelation: "petty_cash_float_balances"
            referencedColumns: ["petty_cash_float_id"]
          },
          {
            foreignKeyName: "expenditure_slips_petty_cash_float_id_fkey"
            columns: ["petty_cash_float_id"]
            isOneToOne: false
            referencedRelation: "petty_cash_floats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenditure_slips_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenditure_slips_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      external_material_groups: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_material_groups_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          category: string | null
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          tenant_id: string
          updated_at: string
        }
        Insert: {
          answer: string
          category?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          question: string
          sort_order?: number
          tenant_id: string
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          question?: string
          sort_order?: number
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faqs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_allocations: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          open_item_id: string
          settlement_id: string
          tenant_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          open_item_id: string
          settlement_id: string
          tenant_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          open_item_id?: string
          settlement_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_allocations_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_balances"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_allocations_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_consumption_v"
            referencedColumns: ["tenant_id", "open_item_id"]
          },
          {
            foreignKeyName: "fin_allocations_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_allocations_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_allocations_settlement_fk"
            columns: ["tenant_id", "settlement_id"]
            isOneToOne: false
            referencedRelation: "fin_settlements"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_allocations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_bank_accounts: {
        Row: {
          account_number: string | null
          bank_name: string | null
          created_at: string
          created_by: string | null
          currency: string
          gl_account_id: string | null
          id: string
          is_active: boolean
          kind: string
          name: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          account_number?: string | null
          bank_name?: string | null
          created_at?: string
          created_by?: string | null
          currency: string
          gl_account_id?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          name: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          account_number?: string | null
          bank_name?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          gl_account_id?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          name?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_bank_accounts_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_bank_accounts_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "fin_bank_accounts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_client_money_incidents: {
        Row: {
          bank_account_id: string | null
          created_at: string
          currency: string
          detail: Json
          detected_automatically: boolean
          detected_by: string | null
          detected_on: string
          id: string
          incident_no: string | null
          kind: string
          release_note: string | null
          released_at: string | null
          released_by: string | null
          shortage: number
          status: string
          tenant_id: string
        }
        Insert: {
          bank_account_id?: string | null
          created_at?: string
          currency: string
          detail?: Json
          detected_automatically?: boolean
          detected_by?: string | null
          detected_on: string
          id?: string
          incident_no?: string | null
          kind?: string
          release_note?: string | null
          released_at?: string | null
          released_by?: string | null
          shortage: number
          status?: string
          tenant_id: string
        }
        Update: {
          bank_account_id?: string | null
          created_at?: string
          currency?: string
          detail?: Json
          detected_automatically?: boolean
          detected_by?: string | null
          detected_on?: string
          id?: string
          incident_no?: string | null
          kind?: string
          release_note?: string | null
          released_at?: string | null
          released_by?: string | null
          shortage?: number
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_client_money_incidents_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_client_money_incidents_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_client_money_reconciliations: {
        Row: {
          bank_account_id: string
          book_balance: number
          created_at: string
          currency: string
          difference: number | null
          id: string
          prepared_at: string
          prepared_by: string
          reconciled_for: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          statement_balance: number | null
          status: string
          tenant_id: string
        }
        Insert: {
          bank_account_id: string
          book_balance: number
          created_at?: string
          currency: string
          difference?: number | null
          id?: string
          prepared_at?: string
          prepared_by: string
          reconciled_for: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          statement_balance?: number | null
          status?: string
          tenant_id: string
        }
        Update: {
          bank_account_id?: string
          book_balance?: number
          created_at?: string
          currency?: string
          difference?: number | null
          id?: string
          prepared_at?: string
          prepared_by?: string
          reconciled_for?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          statement_balance?: number | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_client_money_reconciliations_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_client_money_reconciliations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_credit_applications: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          credit_note_id: string
          id: string
          open_item_id: string
          tenant_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          credit_note_id: string
          id?: string
          open_item_id: string
          tenant_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          credit_note_id?: string
          id?: string
          open_item_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_credit_applications_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_balances"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_credit_applications_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_consumption_v"
            referencedColumns: ["tenant_id", "open_item_id"]
          },
          {
            foreignKeyName: "fin_credit_applications_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_credit_applications_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_credit_applications_note_fk"
            columns: ["tenant_id", "credit_note_id"]
            isOneToOne: false
            referencedRelation: "fin_credit_notes"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_credit_applications_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_credit_notes: {
        Row: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          credit_date: string
          credit_note_no: string
          currency: string
          fx_rate: number
          id: string
          journal_entry_id: string | null
          offset_gl_account_id: string
          party_account_id: string
          realised_result: number
          reason: string
          reference: string | null
          side: string
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          accounting_policy_version?: number
          amount: number
          base_amount?: number | null
          control_role: string
          created_at?: string
          created_by?: string | null
          credit_date: string
          credit_note_no: string
          currency: string
          fx_rate?: number
          id?: string
          journal_entry_id?: string | null
          offset_gl_account_id: string
          party_account_id: string
          realised_result?: number
          reason: string
          reference?: string | null
          side: string
          status?: string
          tenant_id: string
          void_journal_entry_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          accounting_policy_version?: number
          amount?: number
          base_amount?: number | null
          control_role?: string
          created_at?: string
          created_by?: string | null
          credit_date?: string
          credit_note_no?: string
          currency?: string
          fx_rate?: number
          id?: string
          journal_entry_id?: string | null
          offset_gl_account_id?: string
          party_account_id?: string
          realised_result?: number
          reason?: string
          reference?: string | null
          side?: string
          status?: string
          tenant_id?: string
          void_journal_entry_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_credit_notes_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_credit_notes_offset_gl_account_id_fkey"
            columns: ["offset_gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_credit_notes_offset_gl_account_id_fkey"
            columns: ["offset_gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "fin_credit_notes_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_credit_notes_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_credit_notes_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_credit_notes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_credit_notes_void_journal_entry_id_fkey"
            columns: ["void_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_manual_journal_approvals: {
        Row: {
          approver_id: string
          comment: string
          decided_at: string
          decision: string
          id: string
          journal_id: string
          level: number
          required_role: string | null
          round: number
          stage_id: string | null
          tenant_id: string
        }
        Insert: {
          approver_id: string
          comment: string
          decided_at?: string
          decision: string
          id?: string
          journal_id: string
          level: number
          required_role?: string | null
          round?: number
          stage_id?: string | null
          tenant_id: string
        }
        Update: {
          approver_id?: string
          comment?: string
          decided_at?: string
          decision?: string
          id?: string
          journal_id?: string
          level?: number
          required_role?: string | null
          round?: number
          stage_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_manual_journal_approvals_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "fin_manual_journals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_manual_journal_approvals_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_manual_journal_approvals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_manual_journal_lines: {
        Row: {
          created_at: string
          credit: number
          debit: number
          description: string | null
          gl_account_id: string
          id: string
          journal_id: string
          line_no: number
          subledger_source_id: string | null
          subledger_source_type: string | null
          tenant_id: string
        }
        Insert: {
          created_at?: string
          credit?: number
          debit?: number
          description?: string | null
          gl_account_id: string
          id?: string
          journal_id: string
          line_no: number
          subledger_source_id?: string | null
          subledger_source_type?: string | null
          tenant_id: string
        }
        Update: {
          created_at?: string
          credit?: number
          debit?: number
          description?: string | null
          gl_account_id?: string
          id?: string
          journal_id?: string
          line_no?: number
          subledger_source_id?: string | null
          subledger_source_type?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_manual_journal_lines_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_manual_journal_lines_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "fin_manual_journal_lines_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "fin_manual_journals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_manual_journal_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_manual_journals: {
        Row: {
          approval_round: number
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          journal_no: string | null
          posted_at: string | null
          purpose: string
          reference: string
          rejection_reason: string | null
          requested_at: string
          requested_by: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          tenant_id: string
          total_credit: number
          total_debit: number
          updated_at: string
        }
        Insert: {
          approval_round?: number
          created_at?: string
          currency: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          entry_date: string
          id?: string
          journal_entry_id?: string | null
          journal_no?: string | null
          posted_at?: string | null
          purpose: string
          reference: string
          rejection_reason?: string | null
          requested_at?: string
          requested_by: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          tenant_id: string
          total_credit?: number
          total_debit?: number
          updated_at?: string
        }
        Update: {
          approval_round?: number
          created_at?: string
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          entry_date?: string
          id?: string
          journal_entry_id?: string | null
          journal_no?: string | null
          posted_at?: string | null
          purpose?: string
          reference?: string
          rejection_reason?: string | null
          requested_at?: string
          requested_by?: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          tenant_id?: string
          total_credit?: number
          total_debit?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_manual_journals_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_manual_journals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_open_item_dispositions: {
        Row: {
          accounting_policy_version: number
          amount: number
          control_role: string
          counterparty_gl_account_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          journal_entry_id: string
          kind: string
          open_item_id: string
          party_account_id: string
          reason: string
          side: string
          source_id: string | null
          source_type: string | null
          tenant_id: string
        }
        Insert: {
          accounting_policy_version?: number
          amount: number
          control_role: string
          counterparty_gl_account_id: string
          created_at?: string
          created_by?: string | null
          currency: string
          id?: string
          journal_entry_id: string
          kind: string
          open_item_id: string
          party_account_id: string
          reason: string
          side: string
          source_id?: string | null
          source_type?: string | null
          tenant_id: string
        }
        Update: {
          accounting_policy_version?: number
          amount?: number
          control_role?: string
          counterparty_gl_account_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          journal_entry_id?: string
          kind?: string
          open_item_id?: string
          party_account_id?: string
          reason?: string
          side?: string
          source_id?: string | null
          source_type?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_open_item_dispositions_gl_fk"
            columns: ["counterparty_gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_open_item_dispositions_gl_fk"
            columns: ["counterparty_gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "fin_open_item_dispositions_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_balances"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_open_item_dispositions_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_consumption_v"
            referencedColumns: ["tenant_id", "open_item_id"]
          },
          {
            foreignKeyName: "fin_open_item_dispositions_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_open_item_dispositions_item_fk"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_open_item_dispositions_journal_fk"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_open_item_dispositions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_open_items: {
        Row: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          document_date: string
          document_no: string
          due_date: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          party_account_id: string
          side: string
          source_id: string | null
          source_type: string
          tenant_id: string
        }
        Insert: {
          accounting_policy_version?: number
          amount: number
          base_amount?: number | null
          control_role: string
          created_at?: string
          created_by?: string | null
          currency: string
          description?: string | null
          document_date: string
          document_no: string
          due_date?: string | null
          fx_rate?: number
          id?: string
          journal_entry_id?: string | null
          party_account_id: string
          side: string
          source_id?: string | null
          source_type: string
          tenant_id: string
        }
        Update: {
          accounting_policy_version?: number
          amount?: number
          base_amount?: number | null
          control_role?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          document_date?: string
          document_no?: string
          due_date?: string | null
          fx_rate?: number
          id?: string
          journal_entry_id?: string | null
          party_account_id?: string
          side?: string
          source_id?: string | null
          source_type?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_open_items_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_open_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_settlements: {
        Row: {
          accounting_policy_version: number
          amount: number
          bank_account_id: string
          base_amount: number | null
          created_at: string
          created_by: string | null
          currency: string
          direction: string
          funding_transaction_id: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          party_account_id: string
          realised_result: number
          reference: string | null
          settlement_date: string
          settlement_no: string
          status: string
          subledger_only: boolean
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          accounting_policy_version?: number
          amount: number
          bank_account_id: string
          base_amount?: number | null
          created_at?: string
          created_by?: string | null
          currency: string
          direction: string
          funding_transaction_id?: string | null
          fx_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          party_account_id: string
          realised_result?: number
          reference?: string | null
          settlement_date: string
          settlement_no: string
          status?: string
          subledger_only?: boolean
          tenant_id: string
          void_journal_entry_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          accounting_policy_version?: number
          amount?: number
          bank_account_id?: string
          base_amount?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          direction?: string
          funding_transaction_id?: string | null
          fx_rate?: number
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          party_account_id?: string
          realised_result?: number
          reference?: string | null
          settlement_date?: string
          settlement_no?: string
          status?: string
          subledger_only?: boolean
          tenant_id?: string
          void_journal_entry_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_settlements_bank_fk"
            columns: ["tenant_id", "bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "fin_settlements_funding_transaction_id_fkey"
            columns: ["funding_transaction_id"]
            isOneToOne: false
            referencedRelation: "cash_bank_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_settlements_funding_transaction_id_fkey"
            columns: ["funding_transaction_id"]
            isOneToOne: false
            referencedRelation: "v_cash_bank_unmatched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_settlements_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_settlements_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_settlements_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_settlements_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_settlements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_settlements_void_journal_entry_id_fkey"
            columns: ["void_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_transaction_actors: {
        Row: {
          acted_at: string
          acted_by: string | null
          actor_id: string | null
          id: string
          impersonation_session_id: string | null
          journal_entry_id: string
          note: string | null
          related_journal_entry_id: string | null
          role: string
          tenant_id: string
        }
        Insert: {
          acted_at?: string
          acted_by?: string | null
          actor_id?: string | null
          id?: string
          impersonation_session_id?: string | null
          journal_entry_id: string
          note?: string | null
          related_journal_entry_id?: string | null
          role: string
          tenant_id: string
        }
        Update: {
          acted_at?: string
          acted_by?: string | null
          actor_id?: string | null
          id?: string
          impersonation_session_id?: string | null
          journal_entry_id?: string
          note?: string | null
          related_journal_entry_id?: string | null
          role?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_transaction_actors_acted_by_fkey"
            columns: ["acted_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_transaction_actors_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_transaction_actors_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_transaction_actors_related_journal_entry_id_fkey"
            columns: ["related_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_transaction_actors_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_team_members: {
        Row: {
          created_at: string
          id: string
          role: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_team_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      fuel_logs: {
        Row: {
          cost: number | null
          created_at: string
          fuel_liters: number
          id: string
          log_date: string
          machine_id: string
          notes: string | null
          tenant_id: string
        }
        Insert: {
          cost?: number | null
          created_at?: string
          fuel_liters: number
          id?: string
          log_date: string
          machine_id: string
          notes?: string | null
          tenant_id: string
        }
        Update: {
          cost?: number | null
          created_at?: string
          fuel_liters?: number
          id?: string
          log_date?: string
          machine_id?: string
          notes?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fuel_logs_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fuel_logs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fx_rates: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          currency: string
          entered_by: string | null
          id: string
          rate: number
          rate_date: string
          source: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          currency: string
          entered_by?: string | null
          id?: string
          rate: number
          rate_date: string
          source: string
          status?: string
          tenant_id: string
          updated_at?: string
          withdrawn_reason?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          currency?: string
          entered_by?: string | null
          id?: string
          rate?: number
          rate_date?: string
          source?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fx_rates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fx_revaluation_runs: {
        Row: {
          accounting_policy_version: number
          as_of: string
          detail: Json
          id: string
          journal_entry_id: string | null
          posted_at: string
          posted_by: string | null
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          accounting_policy_version?: number
          as_of: string
          detail?: Json
          id?: string
          journal_entry_id?: string | null
          posted_at?: string
          posted_by?: string | null
          status?: string
          tenant_id: string
          void_journal_entry_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          accounting_policy_version?: number
          as_of?: string
          detail?: Json
          id?: string
          journal_entry_id?: string | null
          posted_at?: string
          posted_by?: string | null
          status?: string
          tenant_id?: string
          void_journal_entry_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fx_revaluation_runs_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fx_revaluation_runs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fx_revaluation_runs_void_journal_entry_id_fkey"
            columns: ["void_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      gl_accounts: {
        Row: {
          account_code: string
          account_type: string
          created_at: string
          id: string
          is_active: boolean
          is_control_account: boolean
          is_header: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          account_code: string
          account_type: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_control_account?: boolean
          is_header?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          account_code?: string
          account_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_control_account?: boolean
          is_header?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gl_accounts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      gl_posting_rules: {
        Row: {
          account_role: string
          created_at: string
          gl_account_id: string
          id: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          account_role: string
          created_at?: string
          gl_account_id: string
          id?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          account_role?: string
          created_at?: string
          gl_account_id?: string
          id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gl_posting_rules_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gl_posting_rules_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "gl_posting_rules_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      goods_issue_items: {
        Row: {
          cost_center_id: string | null
          delivered_qty: number
          goods_issue_id: string
          id: string
          item_no: number
          material_catalog_id: string | null
          material_description: string
          remarks: string | null
          requested_qty: number | null
          unit: string
        }
        Insert: {
          cost_center_id?: string | null
          delivered_qty: number
          goods_issue_id: string
          id?: string
          item_no: number
          material_catalog_id?: string | null
          material_description: string
          remarks?: string | null
          requested_qty?: number | null
          unit: string
        }
        Update: {
          cost_center_id?: string | null
          delivered_qty?: number
          goods_issue_id?: string
          id?: string
          item_no?: number
          material_catalog_id?: string | null
          material_description?: string
          remarks?: string | null
          requested_qty?: number | null
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "goods_issue_items_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_issue_items_goods_issue_id_fkey"
            columns: ["goods_issue_id"]
            isOneToOne: false
            referencedRelation: "goods_issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_issue_items_material_catalog_id_fkey"
            columns: ["material_catalog_id"]
            isOneToOne: false
            referencedRelation: "material_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      goods_issues: {
        Row: {
          approved_by_name: string | null
          created_at: string
          id: string
          issue_date: string
          project_label: string | null
          received_by_name: string | null
          tenant_id: string
          voucher_no: string | null
          warehouse_id: string
          warehouse_officer_id: string
        }
        Insert: {
          approved_by_name?: string | null
          created_at?: string
          id?: string
          issue_date?: string
          project_label?: string | null
          received_by_name?: string | null
          tenant_id: string
          voucher_no?: string | null
          warehouse_id: string
          warehouse_officer_id: string
        }
        Update: {
          approved_by_name?: string | null
          created_at?: string
          id?: string
          issue_date?: string
          project_label?: string | null
          received_by_name?: string | null
          tenant_id?: string
          voucher_no?: string | null
          warehouse_id?: string
          warehouse_officer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goods_issues_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_issues_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_issues_warehouse_officer_id_fkey"
            columns: ["warehouse_officer_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_appraisals: {
        Row: {
          comments: string | null
          created_at: string
          created_by: string | null
          employee_id: string
          id: string
          period: string
          rating: number | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          comments?: string | null
          created_at?: string
          created_by?: string | null
          employee_id: string
          id?: string
          period: string
          rating?: number | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          comments?: string | null
          created_at?: string
          created_by?: string | null
          employee_id?: string
          id?: string
          period?: string
          rating?: number | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_appraisals_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_appraisals_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "hr_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_appraisals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_attendance: {
        Row: {
          attendance_date: string
          check_in: string | null
          check_out: string | null
          created_at: string
          employee_id: string
          id: string
          notes: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          attendance_date: string
          check_in?: string | null
          check_out?: string | null
          created_at?: string
          employee_id: string
          id?: string
          notes?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          attendance_date?: string
          check_in?: string | null
          check_out?: string | null
          created_at?: string
          employee_id?: string
          id?: string
          notes?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_attendance_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "hr_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_attendance_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_employee_compensation: {
        Row: {
          basic_salary: number
          contract_reference: string | null
          created_at: string
          created_by: string
          currency: string
          effective_date: string
          employee_id: string
          id: string
          note: string | null
          tenant_id: string
        }
        Insert: {
          basic_salary: number
          contract_reference?: string | null
          created_at?: string
          created_by: string
          currency?: string
          effective_date: string
          employee_id: string
          id?: string
          note?: string | null
          tenant_id: string
        }
        Update: {
          basic_salary?: number
          contract_reference?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          effective_date?: string
          employee_id?: string
          id?: string
          note?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_employee_compensation_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_employee_compensation_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "hr_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_employee_compensation_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_employees: {
        Row: {
          created_at: string
          department_id: string | null
          email: string
          employee_no: string
          employment_status: string
          first_name: string
          hire_date: string | null
          id: string
          is_active: boolean
          last_name: string
          manager_id: string | null
          phone: string | null
          position_id: string | null
          tenant_id: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          email: string
          employee_no: string
          employment_status?: string
          first_name: string
          hire_date?: string | null
          id?: string
          is_active?: boolean
          last_name: string
          manager_id?: string | null
          phone?: string | null
          position_id?: string | null
          tenant_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          department_id?: string | null
          email?: string
          employee_no?: string
          employment_status?: string
          first_name?: string
          hire_date?: string | null
          id?: string
          is_active?: boolean
          last_name?: string
          manager_id?: string | null
          phone?: string | null
          position_id?: string | null
          tenant_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hr_employees_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_employees_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "hr_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_employees_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: false
            referencedRelation: "hr_positions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_employees_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_employees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_job_applications: {
        Row: {
          candidate_name: string
          created_at: string
          email: string | null
          id: string
          job_posting_id: string | null
          phone: string | null
          stage: string
          tenant_id: string
        }
        Insert: {
          candidate_name: string
          created_at?: string
          email?: string | null
          id?: string
          job_posting_id?: string | null
          phone?: string | null
          stage?: string
          tenant_id: string
        }
        Update: {
          candidate_name?: string
          created_at?: string
          email?: string | null
          id?: string
          job_posting_id?: string | null
          phone?: string | null
          stage?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_job_applications_job_posting_id_fkey"
            columns: ["job_posting_id"]
            isOneToOne: false
            referencedRelation: "hr_job_postings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_job_applications_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_job_postings: {
        Row: {
          created_at: string
          department_id: string | null
          description: string | null
          id: string
          position_id: string | null
          status: string
          tenant_id: string
          title: string
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          description?: string | null
          id?: string
          position_id?: string | null
          status?: string
          tenant_id: string
          title: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          description?: string | null
          id?: string
          position_id?: string | null
          status?: string
          tenant_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_job_postings_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_job_postings_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: false
            referencedRelation: "hr_positions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_job_postings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_leave_requests: {
        Row: {
          approver_id: string | null
          created_at: string
          days: number
          employee_id: string
          end_date: string
          id: string
          leave_no: string
          leave_type_id: string
          reason: string | null
          start_date: string
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          approver_id?: string | null
          created_at?: string
          days: number
          employee_id: string
          end_date: string
          id?: string
          leave_no: string
          leave_type_id: string
          reason?: string | null
          start_date: string
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          approver_id?: string | null
          created_at?: string
          days?: number
          employee_id?: string
          end_date?: string
          id?: string
          leave_no?: string
          leave_type_id?: string
          reason?: string | null
          start_date?: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_leave_requests_approver_id_fkey"
            columns: ["approver_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_leave_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "hr_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_leave_requests_leave_type_id_fkey"
            columns: ["leave_type_id"]
            isOneToOne: false
            referencedRelation: "hr_leave_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_leave_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_leave_types: {
        Row: {
          created_at: string
          days_per_year: number
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          days_per_year?: number
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          days_per_year?: number
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_leave_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_payroll_items: {
        Row: {
          allowances: number
          basic_salary: number
          deductions: number
          employee_id: string
          id: string
          net_pay: number | null
          note: string | null
          nssf_employee: number
          nssf_employer: number
          paye_amount: number
          payroll_run_id: string
        }
        Insert: {
          allowances?: number
          basic_salary: number
          deductions?: number
          employee_id: string
          id?: string
          net_pay?: number | null
          note?: string | null
          nssf_employee?: number
          nssf_employer?: number
          paye_amount?: number
          payroll_run_id: string
        }
        Update: {
          allowances?: number
          basic_salary?: number
          deductions?: number
          employee_id?: string
          id?: string
          net_pay?: number | null
          note?: string | null
          nssf_employee?: number
          nssf_employer?: number
          paye_amount?: number
          payroll_run_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_payroll_items_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "hr_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_payroll_items_payroll_run_id_fkey"
            columns: ["payroll_run_id"]
            isOneToOne: false
            referencedRelation: "hr_payroll_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_payroll_items_payroll_run_id_fkey"
            columns: ["payroll_run_id"]
            isOneToOne: false
            referencedRelation: "v_paye_nssf_remittance"
            referencedColumns: ["payroll_run_id"]
          },
        ]
      }
      hr_payroll_runs: {
        Row: {
          amount_disbursed: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_user_id: string | null
          id: string
          impersonation_session_id: string | null
          period: string
          prepared_by: string
          rejected_at: string | null
          rejected_by: string | null
          rejection_reason: string | null
          status: string
          submitted_at: string | null
          tenant_id: string
        }
        Insert: {
          amount_disbursed?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          effective_user_id?: string | null
          id?: string
          impersonation_session_id?: string | null
          period: string
          prepared_by: string
          rejected_at?: string | null
          rejected_by?: string | null
          rejection_reason?: string | null
          status?: string
          submitted_at?: string | null
          tenant_id: string
        }
        Update: {
          amount_disbursed?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          effective_user_id?: string | null
          id?: string
          impersonation_session_id?: string | null
          period?: string
          prepared_by?: string
          rejected_at?: string | null
          rejected_by?: string | null
          rejection_reason?: string | null
          status?: string
          submitted_at?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_payroll_runs_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_payroll_runs_effective_user_id_fkey"
            columns: ["effective_user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_payroll_runs_impersonation_session_id_fkey"
            columns: ["impersonation_session_id"]
            isOneToOne: false
            referencedRelation: "impersonation_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_payroll_runs_prepared_by_fkey"
            columns: ["prepared_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_payroll_runs_rejected_by_fkey"
            columns: ["rejected_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_payroll_runs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_positions: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          tenant_id: string
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          tenant_id: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          tenant_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_positions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_team_members: {
        Row: {
          created_at: string
          id: string
          role: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_team_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_trainings: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          id: string
          provider: string | null
          start_date: string | null
          status: string
          tenant_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          provider?: string | null
          start_date?: string | null
          status?: string
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          provider?: string | null
          start_date?: string | null
          status?: string
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_trainings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_trainings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      impersonation_logs: {
        Row: {
          action: string
          id: string
          logged_at: string
          platform_admin_email: string | null
          platform_admin_id: string
          tenant_id: string | null
        }
        Insert: {
          action: string
          id?: string
          logged_at?: string
          platform_admin_email?: string | null
          platform_admin_id: string
          tenant_id?: string | null
        }
        Update: {
          action?: string
          id?: string
          logged_at?: string
          platform_admin_email?: string | null
          platform_admin_id?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "impersonation_logs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      impersonation_sessions: {
        Row: {
          ended_at: string | null
          expires_at: string | null
          id: string
          impersonated_user_id: string | null
          platform_admin_id: string
          reason: string | null
          started_at: string
          tenant_id: string
        }
        Insert: {
          ended_at?: string | null
          expires_at?: string | null
          id?: string
          impersonated_user_id?: string | null
          platform_admin_id: string
          reason?: string | null
          started_at?: string
          tenant_id: string
        }
        Update: {
          ended_at?: string | null
          expires_at?: string | null
          id?: string
          impersonated_user_id?: string | null
          platform_admin_id?: string
          reason?: string | null
          started_at?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "impersonation_sessions_impersonated_user_id_fkey"
            columns: ["impersonated_user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "impersonation_sessions_platform_admin_id_fkey"
            columns: ["platform_admin_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "impersonation_sessions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      industry_template_items: {
        Row: {
          id: string
          kind: string
          name: string
          payload: Json
          sort_order: number
          template_key: string
        }
        Insert: {
          id?: string
          kind: string
          name: string
          payload?: Json
          sort_order?: number
          template_key: string
        }
        Update: {
          id?: string
          kind?: string
          name?: string
          payload?: Json
          sort_order?: number
          template_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "industry_template_items_template_key_fkey"
            columns: ["template_key"]
            isOneToOne: false
            referencedRelation: "industry_templates"
            referencedColumns: ["key"]
          },
        ]
      }
      industry_templates: {
        Row: {
          created_at: string
          description: string | null
          is_active: boolean
          is_default: boolean
          key: string
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          is_active?: boolean
          is_default?: boolean
          key: string
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          is_active?: boolean
          is_default?: boolean
          key?: string
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ins_agent_commission_accruals: {
        Row: {
          basis: string
          commission_base: number
          created_at: string
          currency: string
          eligible_on: string | null
          fixed_amount: number | null
          gross_amount: number
          id: string
          intermediary_id: string
          journal_entry_id: string | null
          net_amount: number | null
          paid_at: string | null
          paid_on: string | null
          payment_journal_entry_id: string | null
          policy_id: string
          rate_pct: number | null
          reversal_reason: string | null
          status: string
          tenant_id: string
          term_id: string | null
          updated_at: string
          wht_amount: number
          wht_is_final: boolean | null
          wht_parameter_ref: string | null
          wht_rate_pct: number | null
        }
        Insert: {
          basis: string
          commission_base: number
          created_at?: string
          currency: string
          eligible_on?: string | null
          fixed_amount?: number | null
          gross_amount: number
          id?: string
          intermediary_id: string
          journal_entry_id?: string | null
          net_amount?: number | null
          paid_at?: string | null
          paid_on?: string | null
          payment_journal_entry_id?: string | null
          policy_id: string
          rate_pct?: number | null
          reversal_reason?: string | null
          status?: string
          tenant_id: string
          term_id?: string | null
          updated_at?: string
          wht_amount?: number
          wht_is_final?: boolean | null
          wht_parameter_ref?: string | null
          wht_rate_pct?: number | null
        }
        Update: {
          basis?: string
          commission_base?: number
          created_at?: string
          currency?: string
          eligible_on?: string | null
          fixed_amount?: number | null
          gross_amount?: number
          id?: string
          intermediary_id?: string
          journal_entry_id?: string | null
          net_amount?: number | null
          paid_at?: string | null
          paid_on?: string | null
          payment_journal_entry_id?: string | null
          policy_id?: string
          rate_pct?: number | null
          reversal_reason?: string | null
          status?: string
          tenant_id?: string
          term_id?: string | null
          updated_at?: string
          wht_amount?: number
          wht_is_final?: boolean | null
          wht_parameter_ref?: string | null
          wht_rate_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_agent_accruals_intermediary_fk"
            columns: ["tenant_id", "intermediary_id"]
            isOneToOne: false
            referencedRelation: "ins_intermediaries"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_agent_accruals_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_agent_accruals_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_agent_accruals_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_agent_accruals_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_agent_accruals_term_fk"
            columns: ["tenant_id", "term_id"]
            isOneToOne: false
            referencedRelation: "ins_intermediary_terms"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_agent_commission_accruals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_agent_commission_events: {
        Row: {
          accrual_id: string
          actor_id: string | null
          amount: number | null
          created_at: string
          event: string
          id: string
          journal_entry_id: string | null
          note: string | null
          tenant_id: string
        }
        Insert: {
          accrual_id: string
          actor_id?: string | null
          amount?: number | null
          created_at?: string
          event: string
          id?: string
          journal_entry_id?: string | null
          note?: string | null
          tenant_id: string
        }
        Update: {
          accrual_id?: string
          actor_id?: string | null
          amount?: number | null
          created_at?: string
          event?: string
          id?: string
          journal_entry_id?: string | null
          note?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_agent_commission_events_fk"
            columns: ["tenant_id", "accrual_id"]
            isOneToOne: false
            referencedRelation: "ins_agent_commission_accruals"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_agent_commission_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_agent_commission_payments: {
        Row: {
          accrual_id: string
          approved_at: string | null
          approved_by: string | null
          bank_account_id: string
          currency: string
          gross_amount: number
          id: string
          net_amount: number
          note: string | null
          paid_on: string
          payment_journal_entry_id: string | null
          prepared_at: string
          prepared_by: string
          status: string
          tenant_id: string
          wht_amount: number
          wht_is_final: boolean | null
          wht_parameter_ref: string | null
          wht_rate_pct: number | null
        }
        Insert: {
          accrual_id: string
          approved_at?: string | null
          approved_by?: string | null
          bank_account_id: string
          currency: string
          gross_amount: number
          id?: string
          net_amount: number
          note?: string | null
          paid_on: string
          payment_journal_entry_id?: string | null
          prepared_at?: string
          prepared_by: string
          status?: string
          tenant_id: string
          wht_amount?: number
          wht_is_final?: boolean | null
          wht_parameter_ref?: string | null
          wht_rate_pct?: number | null
        }
        Update: {
          accrual_id?: string
          approved_at?: string | null
          approved_by?: string | null
          bank_account_id?: string
          currency?: string
          gross_amount?: number
          id?: string
          net_amount?: number
          note?: string | null
          paid_on?: string
          payment_journal_entry_id?: string | null
          prepared_at?: string
          prepared_by?: string
          status?: string
          tenant_id?: string
          wht_amount?: number
          wht_is_final?: boolean | null
          wht_parameter_ref?: string | null
          wht_rate_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_agent_commission_payments_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_agent_commission_payments_payment_journal_entry_id_fkey"
            columns: ["payment_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_agent_commission_payments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_agent_payments_accrual_fk"
            columns: ["tenant_id", "accrual_id"]
            isOneToOne: false
            referencedRelation: "ins_agent_commission_accruals"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_cancellation_cash_events: {
        Row: {
          actor_id: string
          detail: Json
          event: string
          id: string
          occurred_at: string
          request_id: string
          tenant_id: string
        }
        Insert: {
          actor_id: string
          detail?: Json
          event: string
          id?: string
          occurred_at?: string
          request_id: string
          tenant_id: string
        }
        Update: {
          actor_id?: string
          detail?: Json
          event?: string
          id?: string
          occurred_at?: string
          request_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_cash_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_events_tenant_id_request_id_fkey"
            columns: ["tenant_id", "request_id"]
            isOneToOne: false
            referencedRelation: "ins_cancellation_cash_requests"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_cancellation_cash_journals: {
        Row: {
          journal_entry_id: string
          purpose: string
          request_id: string
          tenant_id: string
        }
        Insert: {
          journal_entry_id: string
          purpose: string
          request_id: string
          tenant_id: string
        }
        Update: {
          journal_entry_id?: string
          purpose?: string
          request_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_cash_journals_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: true
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_journals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_journals_tenant_id_request_id_fkey"
            columns: ["tenant_id", "request_id"]
            isOneToOne: false
            referencedRelation: "ins_cancellation_cash_requests"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_cancellation_cash_requests: {
        Row: {
          adjustment_id: string | null
          amount: number
          bank_account_id: string
          cancellation_id: string
          cash_date: string
          checked_at: string | null
          checker_id: string | null
          created_at: string
          decision_reason: string | null
          id: string
          kind: string
          maker_id: string
          notes: string
          operation_txid: number | null
          reference: string
          request_key: string
          settlement_id: string | null
          status: string
          tenant_id: string
          to_bank_account_id: string | null
          to_settlement_id: string | null
          voided_by_request_id: string | null
          voids_request_id: string | null
        }
        Insert: {
          adjustment_id?: string | null
          amount: number
          bank_account_id: string
          cancellation_id: string
          cash_date: string
          checked_at?: string | null
          checker_id?: string | null
          created_at?: string
          decision_reason?: string | null
          id?: string
          kind: string
          maker_id: string
          notes: string
          operation_txid?: number | null
          reference: string
          request_key: string
          settlement_id?: string | null
          status?: string
          tenant_id: string
          to_bank_account_id?: string | null
          to_settlement_id?: string | null
          voided_by_request_id?: string | null
          voids_request_id?: string | null
        }
        Update: {
          adjustment_id?: string | null
          amount?: number
          bank_account_id?: string
          cancellation_id?: string
          cash_date?: string
          checked_at?: string | null
          checker_id?: string | null
          created_at?: string
          decision_reason?: string | null
          id?: string
          kind?: string
          maker_id?: string
          notes?: string
          operation_txid?: number | null
          reference?: string
          request_key?: string
          settlement_id?: string | null
          status?: string
          tenant_id?: string
          to_bank_account_id?: string | null
          to_settlement_id?: string | null
          voided_by_request_id?: string | null
          voids_request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_cash_request_tenant_id_to_bank_account_id_fkey"
            columns: ["tenant_id", "to_bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_request_tenant_id_voided_by_request__fkey"
            columns: ["tenant_id", "voided_by_request_id"]
            isOneToOne: false
            referencedRelation: "ins_cancellation_cash_requests"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_requests_tenant_id_adjustment_id_fkey"
            columns: ["tenant_id", "adjustment_id"]
            isOneToOne: false
            referencedRelation: "ins_cancellation_insurer_adjustments"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_requests_tenant_id_bank_account_id_fkey"
            columns: ["tenant_id", "bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_requests_tenant_id_cancellation_id_fkey"
            columns: ["tenant_id", "cancellation_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cancellations"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_requests_tenant_id_settlement_id_fkey"
            columns: ["tenant_id", "settlement_id"]
            isOneToOne: false
            referencedRelation: "fin_settlements"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_requests_tenant_id_to_settlement_id_fkey"
            columns: ["tenant_id", "to_settlement_id"]
            isOneToOne: false
            referencedRelation: "fin_settlements"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_cash_requests_tenant_id_voids_request_id_fkey"
            columns: ["tenant_id", "voids_request_id"]
            isOneToOne: false
            referencedRelation: "ins_cancellation_cash_requests"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_cancellation_commission_events: {
        Row: {
          adjustment_id: string
          amount: number
          id: string
          journal_entry_id: string
          request_id: string
          tenant_id: string
        }
        Insert: {
          adjustment_id: string
          amount: number
          id?: string
          journal_entry_id: string
          request_id: string
          tenant_id: string
        }
        Update: {
          adjustment_id?: string
          amount?: number
          id?: string
          journal_entry_id?: string
          request_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_commission_events_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_commission_events_tenant_id_adjustment_id_fkey"
            columns: ["tenant_id", "adjustment_id"]
            isOneToOne: false
            referencedRelation: "ins_cancellation_insurer_adjustments"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_commission_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_commission_events_tenant_id_request_id_fkey"
            columns: ["tenant_id", "request_id"]
            isOneToOne: false
            referencedRelation: "ins_cancellation_cash_requests"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_cancellation_credit_links: {
        Row: {
          amount: number
          cancellation_id: string
          credit_note_id: string
          id: string
          open_item_id: string
          tenant_id: string
        }
        Insert: {
          amount: number
          cancellation_id: string
          credit_note_id: string
          id?: string
          open_item_id: string
          tenant_id: string
        }
        Update: {
          amount?: number
          cancellation_id?: string
          credit_note_id?: string
          id?: string
          open_item_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_credit_links_tenant_id_cancellation_id_fkey"
            columns: ["tenant_id", "cancellation_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cancellations"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_credit_links_tenant_id_credit_note_id_fkey"
            columns: ["tenant_id", "credit_note_id"]
            isOneToOne: false
            referencedRelation: "fin_credit_notes"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_credit_links_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_credit_links_tenant_id_open_item_id_fkey"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_balances"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_credit_links_tenant_id_open_item_id_fkey"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_consumption_v"
            referencedColumns: ["tenant_id", "open_item_id"]
          },
          {
            foreignKeyName: "ins_cancellation_credit_links_tenant_id_open_item_id_fkey"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_credit_links_tenant_id_open_item_id_fkey"
            columns: ["tenant_id", "open_item_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_cancellation_date_evidence: {
        Row: {
          about_date: string
          cancellation_id: string | null
          evidence_date: string
          evidence_kind: string
          evidence_ref: string
          id: string
          note: string | null
          recorded_at: string
          recorded_by: string
          request_key: string | null
          tenant_id: string
          the_date: string | null
        }
        Insert: {
          about_date?: string
          cancellation_id?: string | null
          evidence_date: string
          evidence_kind: string
          evidence_ref: string
          id?: string
          note?: string | null
          recorded_at?: string
          recorded_by: string
          request_key?: string | null
          tenant_id: string
          the_date?: string | null
        }
        Update: {
          about_date?: string
          cancellation_id?: string | null
          evidence_date?: string
          evidence_kind?: string
          evidence_ref?: string
          id?: string
          note?: string | null
          recorded_at?: string
          recorded_by?: string
          request_key?: string | null
          tenant_id?: string
          the_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_date_evidence_cancellation_id_fkey"
            columns: ["cancellation_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_ledger"
            referencedColumns: ["cancellation_id"]
          },
          {
            foreignKeyName: "ins_cancellation_date_evidence_cancellation_id_fkey"
            columns: ["cancellation_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cancellations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_date_evidence_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_cancellation_events: {
        Row: {
          actor_id: string
          cancellation_id: string
          created_at: string
          detail: Json
          event: string
          id: string
          tenant_id: string
        }
        Insert: {
          actor_id: string
          cancellation_id: string
          created_at?: string
          detail?: Json
          event: string
          id?: string
          tenant_id: string
        }
        Update: {
          actor_id?: string
          cancellation_id?: string
          created_at?: string
          detail?: Json
          event?: string
          id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_events_tenant_id_cancellation_id_fkey"
            columns: ["tenant_id", "cancellation_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cancellations"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_cancellation_insurer_adjustments: {
        Row: {
          cancellation_id: string
          commission_clawback: number
          id: string
          insurer_id: string
          insurer_share_id: string | null
          original_commission_entry_id: string | null
          original_commission_state: Json | null
          original_item_id: string
          pass_through_refund: number
          payable_credit: number
          recovery_due: number
          recovery_item_id: string | null
          retained_commission: number
          retained_commission_status: string
          return_premium: number
          tenant_id: string
          total_insurer_credit: number
          transferred_clawback_due: number
        }
        Insert: {
          cancellation_id: string
          commission_clawback: number
          id?: string
          insurer_id: string
          insurer_share_id?: string | null
          original_commission_entry_id?: string | null
          original_commission_state?: Json | null
          original_item_id: string
          pass_through_refund: number
          payable_credit: number
          recovery_due: number
          recovery_item_id?: string | null
          retained_commission: number
          retained_commission_status: string
          return_premium: number
          tenant_id: string
          total_insurer_credit: number
          transferred_clawback_due: number
        }
        Update: {
          cancellation_id?: string
          commission_clawback?: number
          id?: string
          insurer_id?: string
          insurer_share_id?: string | null
          original_commission_entry_id?: string | null
          original_commission_state?: Json | null
          original_item_id?: string
          pass_through_refund?: number
          payable_credit?: number
          recovery_due?: number
          recovery_item_id?: string | null
          retained_commission?: number
          retained_commission_status?: string
          return_premium?: number
          tenant_id?: string
          total_insurer_credit?: number
          transferred_clawback_due?: number
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_insurer_adju_original_commission_entry_id_fkey"
            columns: ["original_commission_entry_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adju_original_commission_entry_id_fkey"
            columns: ["original_commission_entry_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_insurer_share_id_fkey"
            columns: ["tenant_id", "insurer_share_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_insurer_shares"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_original_item_id_fkey"
            columns: ["tenant_id", "original_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_balances"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_original_item_id_fkey"
            columns: ["tenant_id", "original_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_consumption_v"
            referencedColumns: ["tenant_id", "open_item_id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_original_item_id_fkey"
            columns: ["tenant_id", "original_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_original_item_id_fkey"
            columns: ["tenant_id", "original_item_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_recovery_item_id_fkey"
            columns: ["tenant_id", "recovery_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_balances"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_recovery_item_id_fkey"
            columns: ["tenant_id", "recovery_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_consumption_v"
            referencedColumns: ["tenant_id", "open_item_id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_recovery_item_id_fkey"
            columns: ["tenant_id", "recovery_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjust_tenant_id_recovery_item_id_fkey"
            columns: ["tenant_id", "recovery_item_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjustm_tenant_id_cancellation_id_fkey"
            columns: ["tenant_id", "cancellation_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cancellations"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjustments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_insurer_adjustments_tenant_id_insurer_id_fkey"
            columns: ["tenant_id", "insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_cancellation_journals: {
        Row: {
          cancellation_id: string
          journal_entry_id: string
          purpose: string
          tenant_id: string
        }
        Insert: {
          cancellation_id: string
          journal_entry_id: string
          purpose: string
          tenant_id: string
        }
        Update: {
          cancellation_id?: string
          journal_entry_id?: string
          purpose?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_cancellation_journals_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: true
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_cancellation_journals_tenant_id_cancellation_id_fkey"
            columns: ["tenant_id", "cancellation_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cancellations"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_cancellation_journals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_certificate_stock: {
        Row: {
          close_reason: string | null
          closed_at: string | null
          id: string
          issued_at: string | null
          issued_to: string | null
          loaded_at: string
          loaded_by: string | null
          policy_id: string | null
          risk_id: string | null
          serial_no: string
          status: string
          tenant_id: string
        }
        Insert: {
          close_reason?: string | null
          closed_at?: string | null
          id?: string
          issued_at?: string | null
          issued_to?: string | null
          loaded_at?: string
          loaded_by?: string | null
          policy_id?: string | null
          risk_id?: string | null
          serial_no: string
          status?: string
          tenant_id: string
        }
        Update: {
          close_reason?: string | null
          closed_at?: string | null
          id?: string
          issued_at?: string | null
          issued_to?: string | null
          loaded_at?: string
          loaded_by?: string | null
          policy_id?: string | null
          risk_id?: string | null
          serial_no?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_certificate_stock_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_certificate_stock_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_certificate_stock_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_certificate_stock_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_certificate_stock_risk_fk"
            columns: ["tenant_id", "risk_id"]
            isOneToOne: false
            referencedRelation: "ins_risks"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_certificate_stock_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_charge_catalogue: {
        Row: {
          applies_to_product_lines: string[] | null
          basis: string | null
          charge_class: string
          code: string
          collector: string
          created_at: string
          created_by: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          exemptions: Json
          fixed_amount: number | null
          formula: Json
          id: string
          is_active: boolean
          name: string
          notes: string | null
          payable_role: string
          rate_pct: number | null
          recipient_kind: string
          recipient_name: string
          source_reference: string | null
          supersedes_id: string | null
          tenant_id: string | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
          version: number
        }
        Insert: {
          applies_to_product_lines?: string[] | null
          basis?: string | null
          charge_class: string
          code: string
          collector: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          effective_from: string
          effective_to?: string | null
          exemptions?: Json
          fixed_amount?: number | null
          formula: Json
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          payable_role: string
          rate_pct?: number | null
          recipient_kind: string
          recipient_name: string
          source_reference?: string | null
          supersedes_id?: string | null
          tenant_id?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          version?: number
        }
        Update: {
          applies_to_product_lines?: string[] | null
          basis?: string | null
          charge_class?: string
          code?: string
          collector?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          effective_from?: string
          effective_to?: string | null
          exemptions?: Json
          fixed_amount?: number | null
          formula?: Json
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          payable_role?: string
          rate_pct?: number | null
          recipient_kind?: string
          recipient_name?: string
          source_reference?: string | null
          supersedes_id?: string | null
          tenant_id?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ins_charge_catalogue_class_fk"
            columns: ["charge_class"]
            isOneToOne: false
            referencedRelation: "ins_charge_class"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ins_charge_catalogue_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "ins_charge_catalogue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_charge_catalogue_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_charge_catalogue_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_charge_class: {
        Row: {
          code: string
          created_at: string
          is_statutory: boolean
          label: string
          sort_order: number
        }
        Insert: {
          code: string
          created_at?: string
          is_statutory: boolean
          label: string
          sort_order?: number
        }
        Update: {
          code?: string
          created_at?: string
          is_statutory?: boolean
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      ins_charge_param: {
        Row: {
          code: string
          created_at: string
          is_money: boolean
          label: string
        }
        Insert: {
          code: string
          created_at?: string
          is_money: boolean
          label: string
        }
        Update: {
          code?: string
          created_at?: string
          is_money?: boolean
          label?: string
        }
        Relationships: []
      }
      ins_claim_approval_history: {
        Row: {
          claim_id: string
          created_at: string
          effective_at: string
          id: string
          kind: string
          new_amount: number | null
          note: string | null
          previous_amount: number | null
          reason: string
          revised_by: string | null
          tenant_id: string
        }
        Insert: {
          claim_id: string
          created_at?: string
          effective_at?: string
          id?: string
          kind: string
          new_amount?: number | null
          note?: string | null
          previous_amount?: number | null
          reason: string
          revised_by?: string | null
          tenant_id: string
        }
        Update: {
          claim_id?: string
          created_at?: string
          effective_at?: string
          id?: string
          kind?: string
          new_amount?: number | null
          note?: string | null
          previous_amount?: number | null
          reason?: string
          revised_by?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_approval_history_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["tenant_id", "claim_id"]
          },
          {
            foreignKeyName: "ins_claim_approval_history_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_claim_approval_history_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claim_beneficiaries: {
        Row: {
          beneficiary_no: number
          claim_id: string
          contact: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          fixed_amount: number | null
          held_reason: string | null
          id: string
          name: string
          relationship: string | null
          share_pct: number | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          beneficiary_no: number
          claim_id: string
          contact?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          fixed_amount?: number | null
          held_reason?: string | null
          id?: string
          name: string
          relationship?: string | null
          share_pct?: number | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          beneficiary_no?: number
          claim_id?: string
          contact?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          fixed_amount?: number | null
          held_reason?: string | null
          id?: string
          name?: string
          relationship?: string | null
          share_pct?: number | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_beneficiaries_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["claim_id"]
          },
          {
            foreignKeyName: "ins_claim_beneficiaries_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_claim_beneficiaries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claim_correspondence: {
        Row: {
          body: string | null
          channel: string
          claim_id: string
          created_by: string | null
          direction: string
          id: string
          occurred_at: string
          reference: string | null
          subject: string
          tenant_id: string
        }
        Insert: {
          body?: string | null
          channel?: string
          claim_id: string
          created_by?: string | null
          direction: string
          id?: string
          occurred_at?: string
          reference?: string | null
          subject: string
          tenant_id: string
        }
        Update: {
          body?: string | null
          channel?: string
          claim_id?: string
          created_by?: string | null
          direction?: string
          id?: string
          occurred_at?: string
          reference?: string | null
          subject?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_correspondence_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["tenant_id", "claim_id"]
          },
          {
            foreignKeyName: "ins_claim_correspondence_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_claim_correspondence_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claim_documents: {
        Row: {
          claim_id: string
          created_at: string
          doc_type: string
          id: string
          note: string | null
          status: string
          tenant_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          claim_id: string
          created_at?: string
          doc_type: string
          id?: string
          note?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          claim_id?: string
          created_at?: string
          doc_type?: string
          id?: string
          note?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_documents_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["tenant_id", "claim_id"]
          },
          {
            foreignKeyName: "ins_claim_documents_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_claim_documents_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claim_events: {
        Row: {
          actor_id: string | null
          claim_id: string
          created_at: string
          from_status: string | null
          id: string
          note: string | null
          tenant_id: string
          to_status: string
        }
        Insert: {
          actor_id?: string | null
          claim_id: string
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string | null
          tenant_id: string
          to_status: string
        }
        Update: {
          actor_id?: string | null
          claim_id?: string
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string | null
          tenant_id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_events_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["claim_id"]
          },
          {
            foreignKeyName: "ins_claim_events_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_claim_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claim_instalments: {
        Row: {
          amount: number
          claim_id: string
          claim_payment_id: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          evidence_ref: string | null
          expected_on: string
          id: string
          instalment_no: number
          notes: string | null
          paid_amount: number | null
          paid_on: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          amount: number
          claim_id: string
          claim_payment_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          evidence_ref?: string | null
          expected_on: string
          id?: string
          instalment_no: number
          notes?: string | null
          paid_amount?: number | null
          paid_on?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          amount?: number
          claim_id?: string
          claim_payment_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          evidence_ref?: string | null
          expected_on?: string
          id?: string
          instalment_no?: number
          notes?: string | null
          paid_amount?: number | null
          paid_on?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_instalments_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["claim_id"]
          },
          {
            foreignKeyName: "ins_claim_instalments_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_claim_instalments_claim_payment_id_fkey"
            columns: ["claim_payment_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_claim_instalments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claim_payments: {
        Row: {
          accounting_policy_version: number
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          id: string
          kind: string
          notes: string | null
          payment_date: string
          reference: string | null
          settlement_id: string | null
          status: string
          tenant_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          accounting_policy_version?: number
          amount: number
          claim_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          notes?: string | null
          payment_date: string
          reference?: string | null
          settlement_id?: string | null
          status?: string
          tenant_id: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          accounting_policy_version?: number
          amount?: number
          claim_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          notes?: string | null
          payment_date?: string
          reference?: string | null
          settlement_id?: string | null
          status?: string
          tenant_id?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_payments_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["tenant_id", "claim_id"]
          },
          {
            foreignKeyName: "ins_claim_payments_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_claim_payments_settlement_fk"
            columns: ["tenant_id", "settlement_id"]
            isOneToOne: false
            referencedRelation: "fin_settlements"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_claim_payments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claim_recoveries: {
        Row: {
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          credit_gl_account_id: string
          currency: string
          id: string
          journal_entry_id: string | null
          kind: string
          open_item_id: string | null
          payer_party_account_id: string
          raised_on: string
          reason: string
          received_amount: number
          recovery_no: string
          status: string
          tenant_id: string
          updated_at: string
          written_off_amount: number
        }
        Insert: {
          amount: number
          claim_id: string
          created_at?: string
          created_by?: string | null
          credit_gl_account_id: string
          currency: string
          id?: string
          journal_entry_id?: string | null
          kind: string
          open_item_id?: string | null
          payer_party_account_id: string
          raised_on: string
          reason: string
          received_amount?: number
          recovery_no: string
          status?: string
          tenant_id: string
          updated_at?: string
          written_off_amount?: number
        }
        Update: {
          amount?: number
          claim_id?: string
          created_at?: string
          created_by?: string | null
          credit_gl_account_id?: string
          currency?: string
          id?: string
          journal_entry_id?: string | null
          kind?: string
          open_item_id?: string | null
          payer_party_account_id?: string
          raised_on?: string
          reason?: string
          received_amount?: number
          recovery_no?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          written_off_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_recoveries_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["claim_id"]
          },
          {
            foreignKeyName: "ins_claim_recoveries_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_claim_recoveries_payer_party_account_id_fkey"
            columns: ["payer_party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_claim_recoveries_payer_party_account_id_fkey"
            columns: ["payer_party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "ins_claim_recoveries_payer_party_account_id_fkey"
            columns: ["payer_party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "ins_claim_recoveries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claim_reserve_history: {
        Row: {
          claim_id: string
          id: string
          kind: string
          new_amount: number
          previous_amount: number | null
          reason: string
          revised_at: string
          revised_by: string | null
          tenant_id: string
        }
        Insert: {
          claim_id: string
          id?: string
          kind: string
          new_amount: number
          previous_amount?: number | null
          reason: string
          revised_at?: string
          revised_by?: string | null
          tenant_id: string
        }
        Update: {
          claim_id?: string
          id?: string
          kind?: string
          new_amount?: number
          previous_amount?: number | null
          reason?: string
          revised_at?: string
          revised_by?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_claim_reserve_history_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claim_cash_position"
            referencedColumns: ["tenant_id", "claim_id"]
          },
          {
            foreignKeyName: "ins_claim_reserve_history_claim_fk"
            columns: ["tenant_id", "claim_id"]
            isOneToOne: false
            referencedRelation: "ins_claims"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_claim_reserve_history_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_claims: {
        Row: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          approved_amount?: number | null
          assigned_to?: string | null
          claim_no: string
          claim_type?: string
          created_at?: string
          created_by?: string | null
          deceased_on?: string | null
          excess_amount?: number
          excess_handling?: string
          id?: string
          insurer_acknowledged_date?: string | null
          insurer_claim_ref?: string | null
          insurer_notified_date?: string | null
          late_notification?: boolean
          loss_date: string
          loss_description: string
          notified_date?: string
          paid_amount?: number
          payment_mode?: string | null
          policy_id: string
          recognised_at?: string | null
          recognised_by?: string | null
          representative_authority?: string | null
          representative_contact?: string | null
          representative_name?: string | null
          representative_relationship?: string | null
          repudiated_at?: string | null
          repudiated_by?: string | null
          repudiation_date?: string | null
          repudiation_reason?: string | null
          repudiation_reference?: string | null
          repudiation_reopen_reason?: string | null
          repudiation_reopened_at?: string | null
          repudiation_reopened_by?: string | null
          reserve_amount?: number
          review_note?: string | null
          review_state?: string | null
          settled_at?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          approved_amount?: number | null
          assigned_to?: string | null
          claim_no?: string
          claim_type?: string
          created_at?: string
          created_by?: string | null
          deceased_on?: string | null
          excess_amount?: number
          excess_handling?: string
          id?: string
          insurer_acknowledged_date?: string | null
          insurer_claim_ref?: string | null
          insurer_notified_date?: string | null
          late_notification?: boolean
          loss_date?: string
          loss_description?: string
          notified_date?: string
          paid_amount?: number
          payment_mode?: string | null
          policy_id?: string
          recognised_at?: string | null
          recognised_by?: string | null
          representative_authority?: string | null
          representative_contact?: string | null
          representative_name?: string | null
          representative_relationship?: string | null
          repudiated_at?: string | null
          repudiated_by?: string | null
          repudiation_date?: string | null
          repudiation_reason?: string | null
          repudiation_reference?: string | null
          repudiation_reopen_reason?: string | null
          repudiation_reopened_at?: string | null
          repudiation_reopened_by?: string | null
          reserve_amount?: number
          review_note?: string | null
          review_state?: string | null
          settled_at?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_claims_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_claims_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_claims_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_claims_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_claims_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_claims_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_client_advances: {
        Row: {
          amount: number
          applied_amount: number
          applied_at: string | null
          applied_policy_id: string | null
          client_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          journal_entry_id: string | null
          notes: string | null
          open_item_id: string
          receipt_settlement_id: string
          received_on: string
          reference: string | null
          refund_journal_id: string | null
          refunded_amount: number
          refunded_at: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          amount: number
          applied_amount?: number
          applied_at?: string | null
          applied_policy_id?: string | null
          client_id: string
          created_at?: string
          created_by?: string | null
          currency: string
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          open_item_id: string
          receipt_settlement_id: string
          received_on: string
          reference?: string | null
          refund_journal_id?: string | null
          refunded_amount?: number
          refunded_at?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          amount?: number
          applied_amount?: number
          applied_at?: string | null
          applied_policy_id?: string | null
          client_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          open_item_id?: string
          receipt_settlement_id?: string
          received_on?: string
          reference?: string | null
          refund_journal_id?: string | null
          refunded_amount?: number
          refunded_at?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_client_advances_applied_policy_id_fkey"
            columns: ["applied_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_client_advances_applied_policy_id_fkey"
            columns: ["applied_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_client_advances_applied_policy_id_fkey"
            columns: ["applied_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_client_advances_applied_policy_id_fkey"
            columns: ["applied_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_client_advances_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "ins_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_client_advances_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_clients: {
        Row: {
          client_id: string
          client_type: string
          created_at: string
          created_by: string | null
          id: string
          kyc_status: string
          party_account_id: string | null
          relationship_owner_id: string | null
          risk_rating: string
          tax_id: string | null
          tenant_id: string
          updated_at: string
        }
        Insert: {
          client_id: string
          client_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kyc_status?: string
          party_account_id?: string | null
          relationship_owner_id?: string | null
          risk_rating?: string
          tax_id?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          client_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kyc_status?: string
          party_account_id?: string | null
          relationship_owner_id?: string | null
          risk_rating?: string
          tax_id?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_clients_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bd_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_clients_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_clients_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "ins_clients_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "ins_clients_relationship_owner_id_fkey"
            columns: ["relationship_owner_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_clients_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_commission_entries: {
        Row: {
          amount: number
          created_at: string
          earned_by: string | null
          earned_cumulative: number
          earned_last_amount: number | null
          earned_on: string | null
          id: string
          insurer_share_id: string | null
          policy_id: string
          source_open_item_id: string | null
          status: string
          tenant_id: string
          transfer_id: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          earned_by?: string | null
          earned_cumulative?: number
          earned_last_amount?: number | null
          earned_on?: string | null
          id?: string
          insurer_share_id?: string | null
          policy_id: string
          source_open_item_id?: string | null
          status?: string
          tenant_id: string
          transfer_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          earned_by?: string | null
          earned_cumulative?: number
          earned_last_amount?: number | null
          earned_on?: string | null
          id?: string
          insurer_share_id?: string | null
          policy_id?: string
          source_open_item_id?: string | null
          status?: string
          tenant_id?: string
          transfer_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_commission_entries_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_commission_entries_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_entries_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_commission_entries_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_commission_entries_share_fk"
            columns: ["tenant_id", "insurer_share_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_insurer_shares"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_commission_entries_source_open_item_id_fkey"
            columns: ["source_open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_entries_source_open_item_id_fkey"
            columns: ["source_open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_consumption_v"
            referencedColumns: ["open_item_id"]
          },
          {
            foreignKeyName: "ins_commission_entries_source_open_item_id_fkey"
            columns: ["source_open_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_entries_source_open_item_id_fkey"
            columns: ["source_open_item_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_entries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_entries_transfer_fk"
            columns: ["tenant_id", "transfer_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_transfers"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_commission_events: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          entry_id: string
          event: string
          id: string
          journal_entry_id: string | null
          settlement_id: string | null
          tenant_id: string
          transfer_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          entry_id: string
          event: string
          id?: string
          journal_entry_id?: string | null
          settlement_id?: string | null
          tenant_id: string
          transfer_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          entry_id?: string
          event?: string
          id?: string
          journal_entry_id?: string | null
          settlement_id?: string | null
          tenant_id?: string
          transfer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_commission_events_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_events_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_events_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_events_settlement_id_fkey"
            columns: ["settlement_id"]
            isOneToOne: false
            referencedRelation: "fin_settlements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_commission_transfers: {
        Row: {
          accounting_policy_version: number
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          from_bank_account_id: string
          id: string
          journal_entry_id: string | null
          notes: string | null
          status: string
          tenant_id: string
          to_bank_account_id: string
          transfer_date: string
          transfer_no: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          accounting_policy_version?: number
          amount: number
          created_at?: string
          created_by?: string | null
          currency: string
          from_bank_account_id: string
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          status?: string
          tenant_id: string
          to_bank_account_id: string
          transfer_date: string
          transfer_no: string
          void_journal_entry_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          accounting_policy_version?: number
          amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          from_bank_account_id?: string
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          status?: string
          tenant_id?: string
          to_bank_account_id?: string
          transfer_date?: string
          transfer_no?: string
          void_journal_entry_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_commission_transfers_from_fk"
            columns: ["tenant_id", "from_bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_commission_transfers_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_transfers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_transfers_to_fk"
            columns: ["tenant_id", "to_bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_commission_transfers_void_journal_entry_id_fkey"
            columns: ["void_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_endorsement_clawbacks: {
        Row: {
          amount: number
          commission_entry_id: string
          created_at: string
          endorsement_id: string
          id: string
          journal_entry_id: string | null
          tenant_id: string
        }
        Insert: {
          amount: number
          commission_entry_id: string
          created_at?: string
          endorsement_id: string
          id?: string
          journal_entry_id?: string | null
          tenant_id: string
        }
        Update: {
          amount?: number
          commission_entry_id?: string
          created_at?: string
          endorsement_id?: string
          id?: string
          journal_entry_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_endorsement_clawbacks_commission_entry_id_fkey"
            columns: ["commission_entry_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_endorsement_clawbacks_commission_entry_id_fkey"
            columns: ["commission_entry_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_endorsement_clawbacks_endorsement_id_fkey"
            columns: ["endorsement_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_endorsements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_endorsement_clawbacks_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_endorsement_notes: {
        Row: {
          created_at: string
          created_by: string | null
          endorsement_id: string
          id: string
          note: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          endorsement_id: string
          id?: string
          note: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          endorsement_id?: string
          id?: string
          note?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_endorsement_notes_endorsement_fk"
            columns: ["tenant_id", "endorsement_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_endorsements"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_endorsement_notes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_fee_wht_records: {
        Row: {
          basis: string
          cash_request_id: string
          client_id: string
          created_at: string
          currency: string
          gross_amount: number
          id: string
          journal_entry_id: string | null
          net_received: number
          reason: string
          recorded_by: string | null
          tenant_id: string
          wht_amount: number
          wht_parameter_ref: string | null
          wht_rate_pct: number
        }
        Insert: {
          basis: string
          cash_request_id: string
          client_id: string
          created_at?: string
          currency: string
          gross_amount: number
          id?: string
          journal_entry_id?: string | null
          net_received: number
          reason: string
          recorded_by?: string | null
          tenant_id: string
          wht_amount: number
          wht_parameter_ref?: string | null
          wht_rate_pct: number
        }
        Update: {
          basis?: string
          cash_request_id?: string
          client_id?: string
          created_at?: string
          currency?: string
          gross_amount?: number
          id?: string
          journal_entry_id?: string | null
          net_received?: number
          reason?: string
          recorded_by?: string | null
          tenant_id?: string
          wht_amount?: number
          wht_parameter_ref?: string | null
          wht_rate_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "ins_fee_wht_records_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_import_batches: {
        Row: {
          accounting_policy_version: number
          committed_at: string | null
          committed_by: string | null
          control_override_at: string | null
          control_override_by: string | null
          control_override_diff: Json | null
          control_override_reason: string | null
          control_totals: Json
          control_totals_synced_at: string | null
          created_at: string
          created_by: string | null
          cut_over_date: string
          error_count: number
          id: string
          label: string
          opening_accept_note: string | null
          opening_accepted_at: string | null
          opening_accepted_by: string | null
          opening_accepted_diff: Json | null
          opening_posted_at: string | null
          opening_posted_by: string | null
          status: string
          tenant_id: string
          updated_at: string
          validated_at: string | null
        }
        Insert: {
          accounting_policy_version?: number
          committed_at?: string | null
          committed_by?: string | null
          control_override_at?: string | null
          control_override_by?: string | null
          control_override_diff?: Json | null
          control_override_reason?: string | null
          control_totals?: Json
          control_totals_synced_at?: string | null
          created_at?: string
          created_by?: string | null
          cut_over_date: string
          error_count?: number
          id?: string
          label: string
          opening_accept_note?: string | null
          opening_accepted_at?: string | null
          opening_accepted_by?: string | null
          opening_accepted_diff?: Json | null
          opening_posted_at?: string | null
          opening_posted_by?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
          validated_at?: string | null
        }
        Update: {
          accounting_policy_version?: number
          committed_at?: string | null
          committed_by?: string | null
          control_override_at?: string | null
          control_override_by?: string | null
          control_override_diff?: Json | null
          control_override_reason?: string | null
          control_totals?: Json
          control_totals_synced_at?: string | null
          created_at?: string
          created_by?: string | null
          cut_over_date?: string
          error_count?: number
          id?: string
          label?: string
          opening_accept_note?: string | null
          opening_accepted_at?: string | null
          opening_accepted_by?: string | null
          opening_accepted_diff?: Json | null
          opening_posted_at?: string | null
          opening_posted_by?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
          validated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_import_batches_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_import_profiles: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          mapping: Json
          name: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          mapping: Json
          name: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          mapping?: Json
          name?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_import_profiles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_import_receipts: {
        Row: {
          amount: number
          batch_id: string
          created_at: string
          id: string
          policy_id: string
          receipt_date: string
          reference: string | null
          tenant_id: string
        }
        Insert: {
          amount: number
          batch_id: string
          created_at?: string
          id?: string
          policy_id: string
          receipt_date: string
          reference?: string | null
          tenant_id: string
        }
        Update: {
          amount?: number
          batch_id?: string
          created_at?: string
          id?: string
          policy_id?: string
          receipt_date?: string
          reference?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_import_receipts_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "ins_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_import_receipts_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_import_receipts_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_import_receipts_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_import_receipts_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_import_receipts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_import_remittances: {
        Row: {
          amount: number
          batch_id: string
          created_at: string
          id: string
          insurer_id: string | null
          insurer_share_id: string | null
          policy_id: string
          reference: string | null
          remit_date: string
          tenant_id: string
        }
        Insert: {
          amount: number
          batch_id: string
          created_at?: string
          id?: string
          insurer_id?: string | null
          insurer_share_id?: string | null
          policy_id: string
          reference?: string | null
          remit_date: string
          tenant_id: string
        }
        Update: {
          amount?: number
          batch_id?: string
          created_at?: string
          id?: string
          insurer_id?: string | null
          insurer_share_id?: string | null
          policy_id?: string
          reference?: string | null
          remit_date?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_import_remittances_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "ins_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_import_remittances_insurer_id_fkey"
            columns: ["insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_import_remittances_insurer_share_id_fkey"
            columns: ["insurer_share_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["insurer_share_id"]
          },
          {
            foreignKeyName: "ins_import_remittances_insurer_share_id_fkey"
            columns: ["insurer_share_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_insurer_shares"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_import_remittances_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_import_remittances_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_import_remittances_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_import_remittances_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_import_remittances_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_import_rows: {
        Row: {
          batch_id: string
          created_at: string
          errors: Json
          id: string
          line: number
          raw: Json
          resolved: Json
          sheet: string
          status: string
          tenant_id: string
        }
        Insert: {
          batch_id: string
          created_at?: string
          errors?: Json
          id?: string
          line: number
          raw: Json
          resolved?: Json
          sheet: string
          status?: string
          tenant_id: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          errors?: Json
          id?: string
          line?: number
          raw?: Json
          resolved?: Json
          sheet?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_import_rows_batch_fk"
            columns: ["tenant_id", "batch_id"]
            isOneToOne: false
            referencedRelation: "ins_import_batches"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_import_rows_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_insurer_commission_terms: {
        Row: {
          agreed_ref: string
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          id: string
          insurer_id: string
          mode: string
          proposed_at: string
          proposed_by: string
          rationale: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        Insert: {
          agreed_ref: string
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          effective_from: string
          effective_to?: string | null
          id?: string
          insurer_id: string
          mode: string
          proposed_at?: string
          proposed_by: string
          rationale: string
          status?: string
          tenant_id: string
          updated_at?: string
          withdrawn_reason?: string | null
        }
        Update: {
          agreed_ref?: string
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          id?: string
          insurer_id?: string
          mode?: string
          proposed_at?: string
          proposed_by?: string
          rationale?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_insurer_commission_terms_insurer_id_fkey"
            columns: ["insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_insurer_commission_terms_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_insurer_product_rates: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          id: string
          insurer_id: string
          product_line_id: string
          rate: number
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          effective_from: string
          effective_to?: string | null
          entered_by?: string | null
          id?: string
          insurer_id: string
          product_line_id: string
          rate: number
          source_ref: string
          status?: string
          tenant_id: string
          updated_at?: string
          withdrawn_reason?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          entered_by?: string | null
          id?: string
          insurer_id?: string
          product_line_id?: string
          rate?: number
          source_ref?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_insurer_product_rates_insurer_id_fkey"
            columns: ["insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_insurer_product_rates_product_line_id_fkey"
            columns: ["product_line_id"]
            isOneToOne: false
            referencedRelation: "ins_product_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_insurer_product_rates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_insurer_statement_lines: {
        Row: {
          claims_paid: number
          commission: number
          id: string
          policy_id: string
          premium: number
          statement_id: string
          tenant_id: string
        }
        Insert: {
          claims_paid?: number
          commission?: number
          id?: string
          policy_id: string
          premium?: number
          statement_id: string
          tenant_id: string
        }
        Update: {
          claims_paid?: number
          commission?: number
          id?: string
          policy_id?: string
          premium?: number
          statement_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_insurer_statement_lines_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_insurer_statement_lines_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_insurer_statement_lines_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_insurer_statement_lines_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_insurer_statement_lines_stmt_fk"
            columns: ["tenant_id", "statement_id"]
            isOneToOne: false
            referencedRelation: "ins_insurer_statements"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_insurer_statement_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_insurer_statements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          insurer_id: string
          notes: string | null
          period_from: string
          period_to: string
          received_date: string
          statement_ref: string
          status: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          insurer_id: string
          notes?: string | null
          period_from: string
          period_to: string
          received_date?: string
          statement_ref: string
          status?: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          insurer_id?: string
          notes?: string | null
          period_from?: string
          period_to?: string
          received_date?: string
          statement_ref?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_insurer_statements_insurer_fk"
            columns: ["tenant_id", "insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_insurer_statements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_insurers: {
        Row: {
          claim_payment_mode: string
          code: string
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          default_commission_rate_pct: number
          id: string
          is_active: boolean
          name: string
          party_account_id: string | null
          tenant_id: string
          updated_at: string
        }
        Insert: {
          claim_payment_mode?: string
          code: string
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          default_commission_rate_pct?: number
          id?: string
          is_active?: boolean
          name: string
          party_account_id?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          claim_payment_mode?: string
          code?: string
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          default_commission_rate_pct?: number
          id?: string
          is_active?: boolean
          name?: string
          party_account_id?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_insurers_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_insurers_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "ins_insurers_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "ins_insurers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_intermediaries: {
        Row: {
          appointment_ref: string | null
          authorisation_basis: string | null
          authorisation_reference: string | null
          category: string
          code: string
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          id: string
          kind: string
          last_changed_at: string
          last_changed_by: string | null
          licence_authority: string | null
          licence_ref: string | null
          licence_valid_from: string | null
          licence_valid_to: string | null
          name: string
          parent_id: string | null
          status: string
          tenant_id: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          appointment_ref?: string | null
          authorisation_basis?: string | null
          authorisation_reference?: string | null
          category: string
          code: string
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          last_changed_at?: string
          last_changed_by?: string | null
          licence_authority?: string | null
          licence_ref?: string | null
          licence_valid_from?: string | null
          licence_valid_to?: string | null
          name: string
          parent_id?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          appointment_ref?: string | null
          authorisation_basis?: string | null
          authorisation_reference?: string | null
          category?: string
          code?: string
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          last_changed_at?: string
          last_changed_by?: string | null
          licence_authority?: string | null
          licence_ref?: string | null
          licence_valid_from?: string | null
          licence_valid_to?: string | null
          name?: string
          parent_id?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_intermediaries_parent_fk"
            columns: ["tenant_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "ins_intermediaries"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_intermediaries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_intermediary_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          from_status: string | null
          id: string
          intermediary_id: string
          note: string | null
          tenant_id: string
          to_status: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          from_status?: string | null
          id?: string
          intermediary_id: string
          note?: string | null
          tenant_id: string
          to_status?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          from_status?: string | null
          id?: string
          intermediary_id?: string
          note?: string | null
          tenant_id?: string
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_intermediary_events_fk"
            columns: ["tenant_id", "intermediary_id"]
            isOneToOne: false
            referencedRelation: "ins_intermediaries"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_intermediary_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_intermediary_terms: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          basis: string
          created_at: string
          currency: string | null
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          fixed_amount: number | null
          id: string
          intermediary_id: string
          product_line_id: string | null
          rate_pct: number | null
          source_ref: string | null
          status: string
          tenant_id: string
          tier_from_amount: number | null
          tier_to_amount: number | null
          updated_at: string
          withdrawn_reason: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          basis: string
          created_at?: string
          currency?: string | null
          effective_from: string
          effective_to?: string | null
          entered_by?: string | null
          fixed_amount?: number | null
          id?: string
          intermediary_id: string
          product_line_id?: string | null
          rate_pct?: number | null
          source_ref?: string | null
          status?: string
          tenant_id: string
          tier_from_amount?: number | null
          tier_to_amount?: number | null
          updated_at?: string
          withdrawn_reason?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          basis?: string
          created_at?: string
          currency?: string | null
          effective_from?: string
          effective_to?: string | null
          entered_by?: string | null
          fixed_amount?: number | null
          id?: string
          intermediary_id?: string
          product_line_id?: string | null
          rate_pct?: number | null
          source_ref?: string | null
          status?: string
          tenant_id?: string
          tier_from_amount?: number | null
          tier_to_amount?: number | null
          updated_at?: string
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_intermediary_terms_fk"
            columns: ["tenant_id", "intermediary_id"]
            isOneToOne: false
            referencedRelation: "ins_intermediaries"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_intermediary_terms_product_line_id_fkey"
            columns: ["product_line_id"]
            isOneToOne: false
            referencedRelation: "ins_product_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_intermediary_terms_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_notification_marks: {
        Row: {
          kind: string
          policy_id: string
          sent_at: string
          tenant_id: string
        }
        Insert: {
          kind: string
          policy_id: string
          sent_at?: string
          tenant_id: string
        }
        Update: {
          kind?: string
          policy_id?: string
          sent_at?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_notification_marks_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_notification_marks_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_notification_marks_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_notification_marks_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_notification_marks_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
        ]
      }
      ins_policies: {
        Row: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        Insert: {
          accounting_config_snapshot?: Json | null
          agent_id?: string | null
          bound_at?: string | null
          bound_by?: string | null
          branch_id?: string | null
          client_id: string
          commission_amount?: number | null
          commission_rate_pct?: number
          commission_recognition_override?: string | null
          created_at?: string
          created_by?: string | null
          currency: string
          expiry_date: string
          gross_premium?: number
          id?: string
          import_batch_id?: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id?: string | null
          migrated_at?: string | null
          net_premium_to_insurer?: number | null
          notes?: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id?: string | null
          risk_description?: string | null
          status?: string
          statutory_charges_ack?: Json | null
          sum_insured?: number
          tenant_id: string
          transaction_type?: string
          updated_at?: string
        }
        Update: {
          accounting_config_snapshot?: Json | null
          agent_id?: string | null
          bound_at?: string | null
          bound_by?: string | null
          branch_id?: string | null
          client_id?: string
          commission_amount?: number | null
          commission_rate_pct?: number
          commission_recognition_override?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          expiry_date?: string
          gross_premium?: number
          id?: string
          import_batch_id?: string | null
          inception_date?: string
          insurer_id?: string
          journal_entry_id?: string | null
          migrated_at?: string | null
          net_premium_to_insurer?: number | null
          notes?: string | null
          policy_no?: string
          product_line_id?: string
          renewal_of_id?: string | null
          risk_description?: string | null
          status?: string
          statutory_charges_ack?: Json | null
          sum_insured?: number
          tenant_id?: string
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policies_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ins_intermediaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "ins_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_import_batch_fk"
            columns: ["tenant_id", "import_batch_id"]
            isOneToOne: false
            referencedRelation: "ins_import_batches"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policies_insurer_id_fkey"
            columns: ["insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_product_line_id_fkey"
            columns: ["product_line_id"]
            isOneToOne: false
            referencedRelation: "ins_product_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_renewal_fk"
            columns: ["tenant_id", "renewal_of_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policies_renewal_fk"
            columns: ["tenant_id", "renewal_of_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policies_renewal_fk"
            columns: ["tenant_id", "renewal_of_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policies_renewal_fk"
            columns: ["tenant_id", "renewal_of_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_policy_approvals: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: string
          note: string | null
          policy_id: string
          tenant_id: string
        }
        Insert: {
          action: string
          actor_id?: string
          created_at?: string
          id?: string
          note?: string | null
          policy_id: string
          tenant_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: string
          note?: string | null
          policy_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_approvals_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_approvals_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_approvals_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_approvals_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_approvals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_policy_cancellations: {
        Row: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_no: string | null
          cash_at_posting: Json | null
          charge_refunds: Json
          checked_at: string | null
          checked_by: string | null
          clearing_gl_account_id: string | null
          effective_date: string
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          refund_item_id: string | null
          request_key: string
          review_note: string | null
          settlement_date: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          accounting_mappings?: Json | null
          calculation: Json
          cancellation_no?: string | null
          cash_at_posting?: Json | null
          charge_refunds: Json
          checked_at?: string | null
          checked_by?: string | null
          clearing_gl_account_id?: string | null
          effective_date: string
          id?: string
          insurer_terms: Json
          journal_entry_id?: string | null
          manual_exception_accepted?: boolean
          operation_txid?: number | null
          policy_id: string
          posting_date?: string | null
          prepared_at?: string | null
          prepared_by?: string | null
          proposed_at?: string
          proposed_by: string
          reason: string
          refund_item_id?: string | null
          request_key: string
          review_note?: string | null
          settlement_date?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          accounting_mappings?: Json | null
          calculation?: Json
          cancellation_no?: string | null
          cash_at_posting?: Json | null
          charge_refunds?: Json
          checked_at?: string | null
          checked_by?: string | null
          clearing_gl_account_id?: string | null
          effective_date?: string
          id?: string
          insurer_terms?: Json
          journal_entry_id?: string | null
          manual_exception_accepted?: boolean
          operation_txid?: number | null
          policy_id?: string
          posting_date?: string | null
          prepared_at?: string | null
          prepared_by?: string | null
          proposed_at?: string
          proposed_by?: string
          reason?: string
          refund_item_id?: string | null
          request_key?: string
          review_note?: string | null
          settlement_date?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_cancellations_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_clearing_gl_account_id_fkey"
            columns: ["tenant_id", "clearing_gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_clearing_gl_account_id_fkey"
            columns: ["tenant_id", "clearing_gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["tenant_id", "account_id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_refund_item_id_fkey"
            columns: ["tenant_id", "refund_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_balances"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_refund_item_id_fkey"
            columns: ["tenant_id", "refund_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_item_consumption_v"
            referencedColumns: ["tenant_id", "open_item_id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_refund_item_id_fkey"
            columns: ["tenant_id", "refund_item_id"]
            isOneToOne: false
            referencedRelation: "fin_open_items"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cancellations_tenant_id_refund_item_id_fkey"
            columns: ["tenant_id", "refund_item_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_policy_cash_reconciliation_events: {
        Row: {
          actor_id: string
          event: string
          id: string
          occurred_at: string
          policy_id: string
          reconciliation_snapshot: Json
          settlement_id: string
          tenant_id: string
        }
        Insert: {
          actor_id: string
          event: string
          id?: string
          occurred_at?: string
          policy_id: string
          reconciliation_snapshot: Json
          settlement_id: string
          tenant_id: string
        }
        Update: {
          actor_id?: string
          event?: string
          id?: string
          occurred_at?: string
          policy_id?: string
          reconciliation_snapshot?: Json
          settlement_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_cash_reconciliation_eve_tenant_id_settlement_id_fkey"
            columns: ["tenant_id", "settlement_id"]
            isOneToOne: false
            referencedRelation: "fin_settlements"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cash_reconciliation_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_cash_reconciliation_events_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_cash_reconciliation_events_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cash_reconciliation_events_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_cash_reconciliation_events_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
        ]
      }
      ins_policy_cash_requests: {
        Row: {
          amount: number
          bank_account_id: string
          cash_date: string
          checked_at: string | null
          checker_id: string | null
          created_at: string
          decision_reason: string | null
          id: string
          insurer_share_id: string | null
          kind: string
          maker_id: string
          notes: string | null
          operation_txid: number | null
          policy_id: string
          reference: string | null
          request_key: string
          settlement_id: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          amount: number
          bank_account_id: string
          cash_date: string
          checked_at?: string | null
          checker_id?: string | null
          created_at?: string
          decision_reason?: string | null
          id?: string
          insurer_share_id?: string | null
          kind: string
          maker_id: string
          notes?: string | null
          operation_txid?: number | null
          policy_id: string
          reference?: string | null
          request_key: string
          settlement_id?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          amount?: number
          bank_account_id?: string
          cash_date?: string
          checked_at?: string | null
          checker_id?: string | null
          created_at?: string
          decision_reason?: string | null
          id?: string
          insurer_share_id?: string | null
          kind?: string
          maker_id?: string
          notes?: string | null
          operation_txid?: number | null
          policy_id?: string
          reference?: string | null
          request_key?: string
          settlement_id?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_cash_requests_share_fk"
            columns: ["tenant_id", "insurer_share_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_insurer_shares"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cash_requests_tenant_id_bank_account_id_fkey"
            columns: ["tenant_id", "bank_account_id"]
            isOneToOne: false
            referencedRelation: "fin_bank_accounts"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cash_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_cash_requests_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_cash_requests_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_cash_requests_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_cash_requests_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_cash_requests_tenant_id_settlement_id_fkey"
            columns: ["tenant_id", "settlement_id"]
            isOneToOne: false
            referencedRelation: "fin_settlements"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_policy_charge_allocations: {
        Row: {
          amount: number
          charge_id: string
          created_at: string
          currency: string
          id: string
          insurer_id: string
          insurer_share_id: string
          journal_entry_id: string | null
          policy_id: string
          source: string
          tenant_id: string
        }
        Insert: {
          amount: number
          charge_id: string
          created_at?: string
          currency: string
          id?: string
          insurer_id: string
          insurer_share_id: string
          journal_entry_id?: string | null
          policy_id: string
          source: string
          tenant_id: string
        }
        Update: {
          amount?: number
          charge_id?: string
          created_at?: string
          currency?: string
          id?: string
          insurer_id?: string
          insurer_share_id?: string
          journal_entry_id?: string | null
          policy_id?: string
          source?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_charge_allocations_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_charge_allocations_insurer_share_id_fkey"
            columns: ["insurer_share_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_cash_items"
            referencedColumns: ["insurer_share_id"]
          },
          {
            foreignKeyName: "ins_policy_charge_allocations_insurer_share_id_fkey"
            columns: ["insurer_share_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_insurer_shares"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_charge_allocations_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_policy_charge_allocations_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_charge_allocations_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_policy_charge_allocations_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_policy_charge_allocations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_policy_charges: {
        Row: {
          amount: number | null
          catalogue_id: string | null
          catalogue_snapshot: Json | null
          catalogue_version: number | null
          charge_class: string | null
          collector: string | null
          description: string
          fee_class: string | null
          fee_class_reason: string | null
          id: string
          income_gl_account_id: string | null
          kind: string
          payable_role: string | null
          policy_id: string
          recipient_insurer_id: string | null
          recipient_mode: string
          recipient_name: string | null
          reviewed: boolean
          tenant_id: string
          vat_amount: number | null
          vat_mode: string
          vat_rate_parameter_ref: string | null
          vat_rate_pct: number | null
        }
        Insert: {
          amount?: number | null
          catalogue_id?: string | null
          catalogue_snapshot?: Json | null
          catalogue_version?: number | null
          charge_class?: string | null
          collector?: string | null
          description: string
          fee_class?: string | null
          fee_class_reason?: string | null
          id?: string
          income_gl_account_id?: string | null
          kind: string
          payable_role?: string | null
          policy_id: string
          recipient_insurer_id?: string | null
          recipient_mode: string
          recipient_name?: string | null
          reviewed?: boolean
          tenant_id: string
          vat_amount?: number | null
          vat_mode?: string
          vat_rate_parameter_ref?: string | null
          vat_rate_pct?: number | null
        }
        Update: {
          amount?: number | null
          catalogue_id?: string | null
          catalogue_snapshot?: Json | null
          catalogue_version?: number | null
          charge_class?: string | null
          collector?: string | null
          description?: string
          fee_class?: string | null
          fee_class_reason?: string | null
          id?: string
          income_gl_account_id?: string | null
          kind?: string
          payable_role?: string | null
          policy_id?: string
          recipient_insurer_id?: string | null
          recipient_mode?: string
          recipient_name?: string | null
          reviewed?: boolean
          tenant_id?: string
          vat_amount?: number | null
          vat_mode?: string
          vat_rate_parameter_ref?: string | null
          vat_rate_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_charges_catalogue_id_fkey"
            columns: ["catalogue_id"]
            isOneToOne: false
            referencedRelation: "ins_charge_catalogue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_charges_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_charges_tenant_id_income_gl_account_id_fkey"
            columns: ["tenant_id", "income_gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_charges_tenant_id_income_gl_account_id_fkey"
            columns: ["tenant_id", "income_gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["tenant_id", "account_id"]
          },
          {
            foreignKeyName: "ins_policy_charges_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_charges_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_charges_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_charges_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_charges_tenant_id_recipient_insurer_id_fkey"
            columns: ["tenant_id", "recipient_insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_policy_endorsement_events: {
        Row: {
          actor_id: string | null
          created_at: string
          detail: Json | null
          endorsement_id: string
          event: string
          id: string
          tenant_id: string
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          detail?: Json | null
          endorsement_id: string
          event: string
          id?: string
          tenant_id: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          detail?: Json | null
          endorsement_id?: string
          event?: string
          id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_endorsement_events_endorsement_id_fkey"
            columns: ["endorsement_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_endorsements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_endorsement_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_policy_endorsements: {
        Row: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_journal_id: string | null
          cancellation_no: string | null
          cancellation_note: string | null
          cancellation_operation_txid: number | null
          cancelled_at: string | null
          cancelled_by: string | null
          changes: Json
          checked_at: string | null
          checked_by: string | null
          commission_entry_ids: Json
          credit_note_ids: Json
          effective_date: string
          endorsement_no: string | null
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          premium_item_id: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          request_key: string
          review_note: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          accounting_mappings?: Json | null
          calculation: Json
          cancellation_journal_id?: string | null
          cancellation_no?: string | null
          cancellation_note?: string | null
          cancellation_operation_txid?: number | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          changes?: Json
          checked_at?: string | null
          checked_by?: string | null
          commission_entry_ids?: Json
          credit_note_ids?: Json
          effective_date: string
          endorsement_no?: string | null
          id?: string
          insurer_terms: Json
          journal_entry_id?: string | null
          manual_exception_accepted?: boolean
          operation_txid?: number | null
          policy_id: string
          posting_date?: string | null
          premium_item_id?: string | null
          prepared_at?: string | null
          prepared_by?: string | null
          proposed_at?: string
          proposed_by: string
          reason: string
          request_key: string
          review_note?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          accounting_mappings?: Json | null
          calculation?: Json
          cancellation_journal_id?: string | null
          cancellation_no?: string | null
          cancellation_note?: string | null
          cancellation_operation_txid?: number | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          changes?: Json
          checked_at?: string | null
          checked_by?: string | null
          commission_entry_ids?: Json
          credit_note_ids?: Json
          effective_date?: string
          endorsement_no?: string | null
          id?: string
          insurer_terms?: Json
          journal_entry_id?: string | null
          manual_exception_accepted?: boolean
          operation_txid?: number | null
          policy_id?: string
          posting_date?: string | null
          premium_item_id?: string | null
          prepared_at?: string | null
          prepared_by?: string | null
          proposed_at?: string
          proposed_by?: string
          reason?: string
          request_key?: string
          review_note?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_endorsements_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_endorsements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_endorsements_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_endorsements_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_endorsements_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_endorsements_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
        ]
      }
      ins_policy_financial_snapshots: {
        Row: {
          accounting_policy_version: number
          bound_at: string
          bound_by: string
          broker_fee_total: number
          extended: boolean
          invoice_total: number
          journal_entry_id: string
          policy_id: string
          snapshot: Json
          tenant_id: string
          vat_total: number
        }
        Insert: {
          accounting_policy_version?: number
          bound_at?: string
          bound_by: string
          broker_fee_total: number
          extended: boolean
          invoice_total: number
          journal_entry_id: string
          policy_id: string
          snapshot: Json
          tenant_id: string
          vat_total: number
        }
        Update: {
          accounting_policy_version?: number
          bound_at?: string
          bound_by?: string
          broker_fee_total?: number
          extended?: boolean
          invoice_total?: number
          journal_entry_id?: string
          policy_id?: string
          snapshot?: Json
          tenant_id?: string
          vat_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_financial_snapshots_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_financial_snapshots_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_financial_snapshots_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_financial_snapshots_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_financial_snapshots_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_financial_snapshots_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
        ]
      }
      ins_policy_insurer_shares: {
        Row: {
          commission_amount: number | null
          commission_rate_pct: number
          id: string
          insurer_id: string
          insurer_policy_no: string | null
          is_lead: boolean
          pass_through_amount: number | null
          payable_amount: number | null
          policy_id: string
          premium_amount: number | null
          reviewed: boolean
          settlement_basis: string | null
          share_pct: number
          tenant_id: string
        }
        Insert: {
          commission_amount?: number | null
          commission_rate_pct: number
          id?: string
          insurer_id: string
          insurer_policy_no?: string | null
          is_lead?: boolean
          pass_through_amount?: number | null
          payable_amount?: number | null
          policy_id: string
          premium_amount?: number | null
          reviewed?: boolean
          settlement_basis?: string | null
          share_pct: number
          tenant_id: string
        }
        Update: {
          commission_amount?: number | null
          commission_rate_pct?: number
          id?: string
          insurer_id?: string
          insurer_policy_no?: string | null
          is_lead?: boolean
          pass_through_amount?: number | null
          payable_amount?: number | null
          policy_id?: string
          premium_amount?: number | null
          reviewed?: boolean
          settlement_basis?: string | null
          share_pct?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_insurer_shares_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_insurer_shares_tenant_id_insurer_id_fkey"
            columns: ["tenant_id", "insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_insurer_shares_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_insurer_shares_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_insurer_shares_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_insurer_shares_tenant_id_policy_id_fkey"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
        ]
      }
      ins_policy_reversals: {
        Row: {
          accounting_policy_version: number
          accounting_treatment: string
          id: string
          insurer_credit_note_id: string | null
          insurer_journal_entry_id: string | null
          operation_txid: number
          original_journal_entry_id: string
          original_policy_id: string
          outcome: string
          premium_credit_note_id: string | null
          premium_journal_entry_id: string | null
          reason: string
          reissue_requested: boolean
          replacement_policy_id: string | null
          request_key: string
          reversal_date: string
          reversed_at: string
          reversed_by: string
          tenant_id: string
        }
        Insert: {
          accounting_policy_version?: number
          accounting_treatment: string
          id?: string
          insurer_credit_note_id?: string | null
          insurer_journal_entry_id?: string | null
          operation_txid?: number
          original_journal_entry_id: string
          original_policy_id: string
          outcome?: string
          premium_credit_note_id?: string | null
          premium_journal_entry_id?: string | null
          reason: string
          reissue_requested: boolean
          replacement_policy_id?: string | null
          request_key: string
          reversal_date?: string
          reversed_at?: string
          reversed_by?: string
          tenant_id: string
        }
        Update: {
          accounting_policy_version?: number
          accounting_treatment?: string
          id?: string
          insurer_credit_note_id?: string | null
          insurer_journal_entry_id?: string | null
          operation_txid?: number
          original_journal_entry_id?: string
          original_policy_id?: string
          outcome?: string
          premium_credit_note_id?: string | null
          premium_journal_entry_id?: string | null
          reason?: string
          reissue_requested?: boolean
          replacement_policy_id?: string | null
          request_key?: string
          reversal_date?: string
          reversed_at?: string
          reversed_by?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_reversals_insurer_credit_note_id_fkey"
            columns: ["insurer_credit_note_id"]
            isOneToOne: false
            referencedRelation: "fin_credit_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_insurer_journal_entry_id_fkey"
            columns: ["insurer_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_original_journal_entry_id_fkey"
            columns: ["original_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_premium_credit_note_id_fkey"
            columns: ["premium_credit_note_id"]
            isOneToOne: false
            referencedRelation: "fin_credit_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_premium_journal_entry_id_fkey"
            columns: ["premium_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_original_policy_id_fkey"
            columns: ["tenant_id", "original_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_original_policy_id_fkey"
            columns: ["tenant_id", "original_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_original_policy_id_fkey"
            columns: ["tenant_id", "original_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_original_policy_id_fkey"
            columns: ["tenant_id", "original_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_replacement_policy_id_fkey"
            columns: ["tenant_id", "replacement_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_replacement_policy_id_fkey"
            columns: ["tenant_id", "replacement_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_replacement_policy_id_fkey"
            columns: ["tenant_id", "replacement_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_reversals_tenant_id_replacement_policy_id_fkey"
            columns: ["tenant_id", "replacement_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
        ]
      }
      ins_policy_risks: {
        Row: {
          created_at: string
          created_by: string | null
          policy_id: string
          risk_id: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          policy_id: string
          risk_id: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          policy_id?: string
          risk_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_policy_risks_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_risks_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policy_risks_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_risks_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_policy_risks_risk_fk"
            columns: ["tenant_id", "risk_id"]
            isOneToOne: false
            referencedRelation: "ins_risks"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_product_lines: {
        Row: {
          class: string
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          requires_certificate: boolean
          tenant_id: string
        }
        Insert: {
          class?: string
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          requires_certificate?: boolean
          tenant_id: string
        }
        Update: {
          class?: string
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          requires_certificate?: boolean
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_product_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_quotes: {
        Row: {
          accepted_policy_id: string | null
          client_id: string
          commission_rate_pct: number
          created_at: string
          created_by: string | null
          currency: string
          decided_at: string | null
          decided_by: string | null
          gross_premium: number
          id: string
          insurer_id: string
          insurer_ref: string | null
          notes: string | null
          product_line_id: string
          quote_no: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          sum_insured: number
          tenant_id: string
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          accepted_policy_id?: string | null
          client_id: string
          commission_rate_pct?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          gross_premium?: number
          id?: string
          insurer_id: string
          insurer_ref?: string | null
          notes?: string | null
          product_line_id: string
          quote_no: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          sum_insured?: number
          tenant_id: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          accepted_policy_id?: string | null
          client_id?: string
          commission_rate_pct?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          gross_premium?: number
          id?: string
          insurer_id?: string
          insurer_ref?: string | null
          notes?: string | null
          product_line_id?: string
          quote_no?: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          sum_insured?: number
          tenant_id?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_quotes_tenant_client_fk"
            columns: ["tenant_id", "client_id"]
            isOneToOne: false
            referencedRelation: "ins_clients"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_quotes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_quotes_tenant_insurer_fk"
            columns: ["tenant_id", "insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_quotes_tenant_policy_fk"
            columns: ["tenant_id", "accepted_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_quotes_tenant_policy_fk"
            columns: ["tenant_id", "accepted_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_quotes_tenant_policy_fk"
            columns: ["tenant_id", "accepted_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_quotes_tenant_policy_fk"
            columns: ["tenant_id", "accepted_policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_quotes_tenant_product_fk"
            columns: ["tenant_id", "product_line_id"]
            isOneToOne: false
            referencedRelation: "ins_product_lines"
            referencedColumns: ["tenant_id", "id"]
          },
        ]
      }
      ins_refund_approvals: {
        Row: {
          acted_on_behalf_of: string | null
          approver_id: string
          comment: string
          decided_at: string
          decision: string
          id: string
          level: number
          refund_id: string
          stage_id: string | null
          tenant_id: string
        }
        Insert: {
          acted_on_behalf_of?: string | null
          approver_id: string
          comment: string
          decided_at?: string
          decision: string
          id?: string
          level: number
          refund_id: string
          stage_id?: string | null
          tenant_id: string
        }
        Update: {
          acted_on_behalf_of?: string | null
          approver_id?: string
          comment?: string
          decided_at?: string
          decision?: string
          id?: string
          level?: number
          refund_id?: string
          stage_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_refund_approvals_acted_on_behalf_of_fkey"
            columns: ["acted_on_behalf_of"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_refund_approvals_refund_id_fkey"
            columns: ["refund_id"]
            isOneToOne: false
            referencedRelation: "ins_refund_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_refund_approvals_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_refund_approvals_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_refund_requests: {
        Row: {
          advance_id: string
          amount: number
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_reason: string | null
          id: string
          party_account_id: string
          reason: string
          refund_no: string
          requested_at: string
          requested_by: string
          required_level: number | null
          required_role: string | null
          required_stage_id: string | null
          settlement_id: string | null
          split_detail: string | null
          split_flagged: boolean
          status: string
          tenant_id: string
        }
        Insert: {
          advance_id: string
          amount: number
          currency: string
          decided_at?: string | null
          decided_by?: string | null
          decision_reason?: string | null
          id?: string
          party_account_id: string
          reason: string
          refund_no: string
          requested_at?: string
          requested_by: string
          required_level?: number | null
          required_role?: string | null
          required_stage_id?: string | null
          settlement_id?: string | null
          split_detail?: string | null
          split_flagged?: boolean
          status?: string
          tenant_id: string
        }
        Update: {
          advance_id?: string
          amount?: number
          currency?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_reason?: string | null
          id?: string
          party_account_id?: string
          reason?: string
          refund_no?: string
          requested_at?: string
          requested_by?: string
          required_level?: number | null
          required_role?: string | null
          required_stage_id?: string | null
          settlement_id?: string | null
          split_detail?: string | null
          split_flagged?: boolean
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_refund_requests_advance_id_fkey"
            columns: ["advance_id"]
            isOneToOne: false
            referencedRelation: "ins_client_advances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_refund_requests_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_refund_requests_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "ins_refund_requests_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "ins_refund_requests_required_stage_id_fkey"
            columns: ["required_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_refund_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_renewal_notices: {
        Row: {
          channel: string
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          notice_no: string
          policy_id: string
          sent_at: string | null
          sent_by: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          channel?: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          notice_no: string
          policy_id: string
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          channel?: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          notice_no?: string
          policy_id?: string
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_renewal_notices_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: true
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_renewal_notices_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: true
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_renewal_notices_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: true
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_renewal_notices_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: true
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_renewal_notices_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_renewal_outcomes: {
        Row: {
          id: string
          outcome: string
          policy_id: string
          reason: string
          recorded_at: string
          recorded_by: string | null
          tenant_id: string
        }
        Insert: {
          id?: string
          outcome: string
          policy_id: string
          reason: string
          recorded_at?: string
          recorded_by?: string | null
          tenant_id: string
        }
        Update: {
          id?: string
          outcome?: string
          policy_id?: string
          reason?: string
          recorded_at?: string
          recorded_by?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_renewal_outcomes_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: true
            referencedRelation: "ins_client_statement"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_renewal_outcomes_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: true
            referencedRelation: "ins_policies"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_renewal_outcomes_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: true
            referencedRelation: "ins_production_book"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_renewal_outcomes_policy_fk"
            columns: ["tenant_id", "policy_id"]
            isOneToOne: true
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["tenant_id", "policy_id"]
          },
          {
            foreignKeyName: "ins_renewal_outcomes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_risks: {
        Row: {
          chassis_no: string | null
          client_id: string
          created_at: string
          created_by: string | null
          description: string
          engine_no: string | null
          id: string
          make: string | null
          model: string | null
          product_line_id: string
          reg_no: string | null
          risk_type: string
          status: string
          sum_insured: number
          tenant_id: string
          updated_at: string
          year_made: number | null
        }
        Insert: {
          chassis_no?: string | null
          client_id: string
          created_at?: string
          created_by?: string | null
          description: string
          engine_no?: string | null
          id?: string
          make?: string | null
          model?: string | null
          product_line_id: string
          reg_no?: string | null
          risk_type: string
          status?: string
          sum_insured?: number
          tenant_id: string
          updated_at?: string
          year_made?: number | null
        }
        Update: {
          chassis_no?: string | null
          client_id?: string
          created_at?: string
          created_by?: string | null
          description?: string
          engine_no?: string | null
          id?: string
          make?: string | null
          model?: string | null
          product_line_id?: string
          reg_no?: string | null
          risk_type?: string
          status?: string
          sum_insured?: number
          tenant_id?: string
          updated_at?: string
          year_made?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_risks_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "ins_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_risks_product_line_id_fkey"
            columns: ["product_line_id"]
            isOneToOne: false
            referencedRelation: "ins_product_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_risks_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_wht_remittance_lines: {
        Row: {
          accrual_id: string
          amount: number
          created_at: string
          id: string
          remittance_id: string
          tenant_id: string
        }
        Insert: {
          accrual_id: string
          amount: number
          created_at?: string
          id?: string
          remittance_id: string
          tenant_id: string
        }
        Update: {
          accrual_id?: string
          amount?: number
          created_at?: string
          id?: string
          remittance_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_wht_remittance_lines_accrual_fk"
            columns: ["tenant_id", "accrual_id"]
            isOneToOne: true
            referencedRelation: "ins_agent_commission_accruals"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_wht_remittance_lines_fk"
            columns: ["tenant_id", "remittance_id"]
            isOneToOne: false
            referencedRelation: "ins_wht_remittances"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_wht_remittance_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_wht_remittances: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          currency: string
          id: string
          journal_entry_id: string | null
          paid_on: string | null
          payment_reference: string | null
          period_end: string
          period_start: string
          prepared_by: string | null
          remittance_no: string
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          currency: string
          id?: string
          journal_entry_id?: string | null
          paid_on?: string | null
          payment_reference?: string | null
          period_end: string
          period_start: string
          prepared_by?: string | null
          remittance_no: string
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          currency?: string
          id?: string
          journal_entry_id?: string | null
          paid_on?: string | null
          payment_reference?: string | null
          period_end?: string
          period_start?: string
          prepared_by?: string | null
          remittance_no?: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ins_wht_remittances_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          finance_role: string | null
          id: string
          invited_by: string
          modules_and_roles: Json | null
          role_bundle: string
          status: string
          tenant_id: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          finance_role?: string | null
          id?: string
          invited_by: string
          modules_and_roles?: Json | null
          role_bundle?: string
          status?: string
          tenant_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          finance_role?: string | null
          id?: string
          invited_by?: string
          modules_and_roles?: Json | null
          role_bundle?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_requests: {
        Row: {
          amount: number
          cost_center_id: string | null
          created_at: string | null
          current_stage_id: string | null
          department_id: string | null
          description: string | null
          id: string
          requester_id: string
          status: string
          tenant_id: string
          updated_at: string | null
          vendor_name: string | null
        }
        Insert: {
          amount?: number
          cost_center_id?: string | null
          created_at?: string | null
          current_stage_id?: string | null
          department_id?: string | null
          description?: string | null
          id?: string
          requester_id: string
          status?: string
          tenant_id: string
          updated_at?: string | null
          vendor_name?: string | null
        }
        Update: {
          amount?: number
          cost_center_id?: string | null
          created_at?: string | null
          current_stage_id?: string | null
          department_id?: string | null
          description?: string | null
          id?: string
          requester_id?: string
          status?: string
          tenant_id?: string
          updated_at?: string | null
          vendor_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_requests_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_requests_current_stage_id_fkey"
            columns: ["current_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_requests_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      it_tickets: {
        Row: {
          approval_notes: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          assignee_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          department_id: string
          description: string
          id: string
          priority: string
          requester_id: string
          requires_approval: boolean
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at: string
        }
        Insert: {
          approval_notes?: string | null
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          assignee_id?: string | null
          category: string
          closed_at?: string | null
          created_at?: string
          department_id: string
          description: string
          id?: string
          priority?: string
          requester_id: string
          requires_approval?: boolean
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at?: string
        }
        Update: {
          approval_notes?: string | null
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          assignee_id?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string
          department_id?: string
          description?: string
          id?: string
          priority?: string
          requester_id?: string
          requires_approval?: boolean
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: string
          subject?: string
          tenant_id?: string
          ticket_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "it_tickets_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "it_tickets_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "it_tickets_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "it_tickets_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "it_tickets_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          accounting_policy_version: number
          created_at: string
          description: string | null
          entry_date: string
          id: string
          posted_by: string | null
          source_id: string | null
          source_type: string
          status: string
          tenant_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          accounting_policy_version?: number
          created_at?: string
          description?: string | null
          entry_date: string
          id?: string
          posted_by?: string | null
          source_id?: string | null
          source_type: string
          status?: string
          tenant_id: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          accounting_policy_version?: number
          created_at?: string
          description?: string | null
          entry_date?: string
          id?: string
          posted_by?: string | null
          source_id?: string | null
          source_type?: string
          status?: string
          tenant_id?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entry_lines: {
        Row: {
          base_credit: number | null
          base_debit: number | null
          credit: number
          currency: string
          debit: number
          description: string | null
          fx_rate: number
          gl_account_id: string
          id: string
          is_rounding: boolean
          journal_entry_id: string
          tenant_id: string
        }
        Insert: {
          base_credit?: number | null
          base_debit?: number | null
          credit?: number
          currency: string
          debit?: number
          description?: string | null
          fx_rate?: number
          gl_account_id: string
          id?: string
          is_rounding?: boolean
          journal_entry_id: string
          tenant_id: string
        }
        Update: {
          base_credit?: number | null
          base_debit?: number | null
          credit?: number
          currency?: string
          debit?: number
          description?: string | null
          fx_rate?: number
          gl_account_id?: string
          id?: string
          is_rounding?: boolean
          journal_entry_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_entry_lines_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_gl_account_id_fkey"
            columns: ["gl_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "journal_entry_lines_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      kb_articles: {
        Row: {
          category: string | null
          content: string
          created_at: string
          created_by: string | null
          id: string
          is_published: boolean
          tenant_id: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_published?: boolean
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_published?: boolean
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kb_articles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kb_articles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      law_case_hearings: {
        Row: {
          case_id: string
          created_at: string
          created_by: string | null
          hearing_date: string
          id: string
          location: string | null
          notes: string | null
          outcome: string | null
          tenant_id: string
        }
        Insert: {
          case_id: string
          created_at?: string
          created_by?: string | null
          hearing_date: string
          id?: string
          location?: string | null
          notes?: string | null
          outcome?: string | null
          tenant_id: string
        }
        Update: {
          case_id?: string
          created_at?: string
          created_by?: string | null
          hearing_date?: string
          id?: string
          location?: string | null
          notes?: string | null
          outcome?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "law_case_hearings_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "law_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_case_hearings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_case_hearings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      law_case_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "law_case_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      law_cases: {
        Row: {
          case_no: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          lawyer_name: string | null
          status: string
          tenant_id: string
          title: string
          type_id: string | null
          updated_at: string
        }
        Insert: {
          case_no: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          lawyer_name?: string | null
          status?: string
          tenant_id: string
          title: string
          type_id?: string | null
          updated_at?: string
        }
        Update: {
          case_no?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          lawyer_name?: string | null
          status?: string
          tenant_id?: string
          title?: string
          type_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "law_cases_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_cases_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_cases_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "law_case_types"
            referencedColumns: ["id"]
          },
        ]
      }
      law_compliance_register: {
        Row: {
          created_at: string
          created_by: string
          due_date: string | null
          id: string
          item_no: string
          owner_id: string | null
          regulation: string | null
          status: string
          tenant_id: string
          title: string
        }
        Insert: {
          created_at?: string
          created_by?: string
          due_date?: string | null
          id?: string
          item_no: string
          owner_id?: string | null
          regulation?: string | null
          status?: string
          tenant_id: string
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string
          due_date?: string | null
          id?: string
          item_no?: string
          owner_id?: string | null
          regulation?: string | null
          status?: string
          tenant_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "law_compliance_register_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_compliance_register_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_compliance_register_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      law_contract_decisions: {
        Row: {
          contract_id: string
          created_at: string
          decided_by: string
          decision: string
          id: string
          notes: string | null
          tenant_id: string
        }
        Insert: {
          contract_id: string
          created_at?: string
          decided_by: string
          decision: string
          id?: string
          notes?: string | null
          tenant_id: string
        }
        Update: {
          contract_id?: string
          created_at?: string
          decided_by?: string
          decision?: string
          id?: string
          notes?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "law_contract_decisions_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "law_contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_contract_decisions_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_contract_decisions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      law_contract_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "law_contract_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      law_contracts: {
        Row: {
          contract_no: string
          created_at: string
          created_by: string | null
          currency: string
          end_date: string | null
          id: string
          party_name: string
          start_date: string | null
          status: string
          tenant_id: string
          title: string
          type_id: string | null
          updated_at: string
          value: number | null
        }
        Insert: {
          contract_no: string
          created_at?: string
          created_by?: string | null
          currency?: string
          end_date?: string | null
          id?: string
          party_name: string
          start_date?: string | null
          status?: string
          tenant_id: string
          title: string
          type_id?: string | null
          updated_at?: string
          value?: number | null
        }
        Update: {
          contract_no?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          end_date?: string | null
          id?: string
          party_name?: string
          start_date?: string | null
          status?: string
          tenant_id?: string
          title?: string
          type_id?: string | null
          updated_at?: string
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "law_contracts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_contracts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_contracts_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "law_contract_types"
            referencedColumns: ["id"]
          },
        ]
      }
      law_filing_events: {
        Row: {
          actor_id: string
          created_at: string
          filing_id: string
          id: string
          note: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          actor_id: string
          created_at?: string
          filing_id: string
          id?: string
          note?: string | null
          status: string
          tenant_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          filing_id?: string
          id?: string
          note?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "law_filing_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_filing_events_filing_id_fkey"
            columns: ["filing_id"]
            isOneToOne: false
            referencedRelation: "law_regulatory_filings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_filing_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      law_regulatory_filings: {
        Row: {
          created_at: string
          created_by: string | null
          due_date: string | null
          filing_date: string | null
          filing_type: string | null
          id: string
          reference_no: string | null
          status: string
          tenant_id: string
          title: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          filing_date?: string | null
          filing_type?: string | null
          id?: string
          reference_no?: string | null
          status?: string
          tenant_id: string
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          filing_date?: string | null
          filing_type?: string | null
          id?: string
          reference_no?: string | null
          status?: string
          tenant_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "law_regulatory_filings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "law_regulatory_filings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      licenses: {
        Row: {
          asset_id: string
          created_at: string
          expiry_date: string | null
          id: string
          license_key: string | null
          notes: string | null
          seats_total: number
          tenant_id: string
          updated_at: string
          vendor: string | null
        }
        Insert: {
          asset_id: string
          created_at?: string
          expiry_date?: string | null
          id?: string
          license_key?: string | null
          notes?: string | null
          seats_total?: number
          tenant_id: string
          updated_at?: string
          vendor?: string | null
        }
        Update: {
          asset_id?: string
          created_at?: string
          expiry_date?: string | null
          id?: string
          license_key?: string | null
          notes?: string | null
          seats_total?: number
          tenant_id?: string
          updated_at?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "licenses_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "licenses_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      line_item_receipts: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          id: string
          line_item_id: string
          note: string | null
          received_at: string
          received_by: string
          received_qty: number
          voucher_no: string | null
          warehouse_id: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          id?: string
          line_item_id: string
          note?: string | null
          received_at?: string
          received_by: string
          received_qty: number
          voucher_no?: string | null
          warehouse_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          id?: string
          line_item_id?: string
          note?: string | null
          received_at?: string
          received_by?: string
          received_qty?: number
          voucher_no?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "line_item_receipts_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "line_item_receipts_line_item_id_fkey"
            columns: ["line_item_id"]
            isOneToOne: false
            referencedRelation: "line_item_receipt_status"
            referencedColumns: ["line_item_id"]
          },
          {
            foreignKeyName: "line_item_receipts_line_item_id_fkey"
            columns: ["line_item_id"]
            isOneToOne: false
            referencedRelation: "request_line_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "line_item_receipts_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "line_item_receipts_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      machine_assignments: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          machine_id: string
          operator_name: string | null
          project_name: string | null
          start_date: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          machine_id: string
          operator_name?: string | null
          project_name?: string | null
          start_date?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          machine_id?: string
          operator_name?: string | null
          project_name?: string | null
          start_date?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "machine_assignments_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machine_assignments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      machine_maintenance_events: {
        Row: {
          actor_id: string
          actual_cost: number | null
          created_at: string
          id: string
          note: string | null
          request_id: string
          status: string
          tenant_id: string
        }
        Insert: {
          actor_id: string
          actual_cost?: number | null
          created_at?: string
          id?: string
          note?: string | null
          request_id: string
          status: string
          tenant_id: string
        }
        Update: {
          actor_id?: string
          actual_cost?: number | null
          created_at?: string
          id?: string
          note?: string | null
          request_id?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "machine_maintenance_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machine_maintenance_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "maintenance_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machine_maintenance_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      machine_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "machine_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      machines: {
        Row: {
          created_at: string
          id: string
          location: string | null
          machine_no: string
          model: string | null
          name: string
          purchase_date: string | null
          serial_number: string | null
          status: string
          tenant_id: string
          type_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          location?: string | null
          machine_no: string
          model?: string | null
          name: string
          purchase_date?: string | null
          serial_number?: string | null
          status?: string
          tenant_id: string
          type_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          location?: string | null
          machine_no?: string
          model?: string | null
          name?: string
          purchase_date?: string | null
          serial_number?: string | null
          status?: string
          tenant_id?: string
          type_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "machines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machines_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "machine_types"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_requests: {
        Row: {
          actual_cost: number | null
          assigned_to: string | null
          completed_date: string | null
          created_at: string
          description: string
          id: string
          machine_id: string
          overdue_notified_at: string | null
          requested_by: string | null
          scheduled_date: string | null
          status: string
          tenant_id: string
          type: string
          updated_at: string
        }
        Insert: {
          actual_cost?: number | null
          assigned_to?: string | null
          completed_date?: string | null
          created_at?: string
          description: string
          id?: string
          machine_id: string
          overdue_notified_at?: string | null
          requested_by?: string | null
          scheduled_date?: string | null
          status?: string
          tenant_id: string
          type: string
          updated_at?: string
        }
        Update: {
          actual_cost?: number | null
          assigned_to?: string | null
          completed_date?: string | null
          created_at?: string
          description?: string
          id?: string
          machine_id?: string
          overdue_notified_at?: string | null
          requested_by?: string | null
          scheduled_date?: string | null
          status?: string
          tenant_id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_requests_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_requests_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      material_catalog: {
        Row: {
          code: string | null
          created_at: string | null
          description_en: string | null
          description_fr: string | null
          description_tr: string | null
          external_material_group_id: string | null
          id: string
          is_active: boolean
          material_group_id: string | null
          material_type_id: string | null
          name: string
          old_material_code: string | null
          tenant_id: string
          unit: string | null
        }
        Insert: {
          code?: string | null
          created_at?: string | null
          description_en?: string | null
          description_fr?: string | null
          description_tr?: string | null
          external_material_group_id?: string | null
          id?: string
          is_active?: boolean
          material_group_id?: string | null
          material_type_id?: string | null
          name: string
          old_material_code?: string | null
          tenant_id: string
          unit?: string | null
        }
        Update: {
          code?: string | null
          created_at?: string | null
          description_en?: string | null
          description_fr?: string | null
          description_tr?: string | null
          external_material_group_id?: string | null
          id?: string
          is_active?: boolean
          material_group_id?: string | null
          material_type_id?: string | null
          name?: string
          old_material_code?: string | null
          tenant_id?: string
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "material_catalog_external_material_group_id_fkey"
            columns: ["external_material_group_id"]
            isOneToOne: false
            referencedRelation: "external_material_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_catalog_material_group_id_fkey"
            columns: ["material_group_id"]
            isOneToOne: false
            referencedRelation: "material_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_catalog_material_type_id_fkey"
            columns: ["material_type_id"]
            isOneToOne: false
            referencedRelation: "material_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_catalog_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      material_groups: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_groups_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      material_receipt_assignments: {
        Row: {
          assigned_by: string
          created_at: string
          id: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          assigned_by: string
          created_at?: string
          id?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          assigned_by?: string
          created_at?: string
          id?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_receipt_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_receipt_assignments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_receipt_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      material_request_batches: {
        Row: {
          created_at: string | null
          id: string
          requester_id: string
          tenant_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          requester_id: string
          tenant_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          requester_id?: string
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "material_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      material_request_items: {
        Row: {
          batch_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          description_en: string | null
          description_fr: string | null
          description_tr: string | null
          external_material_group_id: string | null
          id: string
          material_catalog_id: string | null
          material_group_id: string | null
          material_type_id: string | null
          name: string
          old_material_code: string | null
          rejection_message: string | null
          status: string
          tenant_id: string
          unit: string | null
        }
        Insert: {
          batch_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          description_en?: string | null
          description_fr?: string | null
          description_tr?: string | null
          external_material_group_id?: string | null
          id?: string
          material_catalog_id?: string | null
          material_group_id?: string | null
          material_type_id?: string | null
          name: string
          old_material_code?: string | null
          rejection_message?: string | null
          status?: string
          tenant_id: string
          unit?: string | null
        }
        Update: {
          batch_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          description_en?: string | null
          description_fr?: string | null
          description_tr?: string | null
          external_material_group_id?: string | null
          id?: string
          material_catalog_id?: string | null
          material_group_id?: string | null
          material_type_id?: string | null
          name?: string
          old_material_code?: string | null
          rejection_message?: string | null
          status?: string
          tenant_id?: string
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "material_request_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "material_request_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_request_items_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_request_items_external_material_group_id_fkey"
            columns: ["external_material_group_id"]
            isOneToOne: false
            referencedRelation: "external_material_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_request_items_material_catalog_id_fkey"
            columns: ["material_catalog_id"]
            isOneToOne: false
            referencedRelation: "material_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_request_items_material_group_id_fkey"
            columns: ["material_group_id"]
            isOneToOne: false
            referencedRelation: "material_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_request_items_material_type_id_fkey"
            columns: ["material_type_id"]
            isOneToOne: false
            referencedRelation: "material_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_request_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      material_types: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          invoice_request_id: string | null
          link_path: string | null
          purchase_order_id: string | null
          read_at: string | null
          recipient_id: string
          request_id: string | null
          tenant_id: string
          title: string
          type: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          invoice_request_id?: string | null
          link_path?: string | null
          purchase_order_id?: string | null
          read_at?: string | null
          recipient_id: string
          request_id?: string | null
          tenant_id: string
          title: string
          type: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          invoice_request_id?: string | null
          link_path?: string | null
          purchase_order_id?: string | null
          read_at?: string | null
          recipient_id?: string
          request_id?: string | null
          tenant_id?: string
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_invoice_request_id_fkey"
            columns: ["invoice_request_id"]
            isOneToOne: false
            referencedRelation: "invoice_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["purchase_order_id"]
          },
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["request_id"]
          },
          {
            foreignKeyName: "notifications_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      oif_sequences: {
        Row: {
          invoice_type: string
          last_number: number
          organization_id: string
        }
        Insert: {
          invoice_type: string
          last_number?: number
          organization_id: string
        }
        Update: {
          invoice_type?: string
          last_number?: number
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "oif_sequences_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      operation_logs: {
        Row: {
          created_at: string
          hours_used: number
          id: string
          log_date: string
          machine_id: string
          operator_name: string | null
          tenant_id: string
          work_description: string | null
        }
        Insert: {
          created_at?: string
          hours_used: number
          id?: string
          log_date: string
          machine_id: string
          operator_name?: string | null
          tenant_id: string
          work_description?: string | null
        }
        Update: {
          created_at?: string
          hours_used?: number
          id?: string
          log_date?: string
          machine_id?: string
          operator_name?: string | null
          tenant_id?: string
          work_description?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "operation_logs_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operation_logs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          company_code: string
          created_at: string
          id: string
          is_active: boolean
          site_name: string
          tenant_id: string
        }
        Insert: {
          company_code: string
          created_at?: string
          id?: string
          is_active?: boolean
          site_name: string
          tenant_id: string
        }
        Update: {
          company_code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          site_name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_approvers: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          role: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          role: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          role?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_approvers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_approvers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      petty_cash_floats: {
        Row: {
          ceiling_amount: number
          cost_center_id: string
          created_at: string
          currency: string
          custodian_user_id: string
          float_name: string
          id: string
          is_active: boolean
          tenant_id: string
          updated_at: string
        }
        Insert: {
          ceiling_amount: number
          cost_center_id: string
          created_at?: string
          currency?: string
          custodian_user_id: string
          float_name: string
          id?: string
          is_active?: boolean
          tenant_id: string
          updated_at?: string
        }
        Update: {
          ceiling_amount?: number
          cost_center_id?: string
          created_at?: string
          currency?: string
          custodian_user_id?: string
          float_name?: string
          id?: string
          is_active?: boolean
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "petty_cash_floats_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "petty_cash_floats_custodian_user_id_fkey"
            columns: ["custodian_user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "petty_cash_floats_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      petty_cash_replenishments: {
        Row: {
          amount: number
          bank_account: string | null
          created_at: string
          description: string | null
          funded_from: string
          id: string
          petty_cash_float_id: string
          recorded_by: string
          replenished_date: string
          tenant_id: string
        }
        Insert: {
          amount: number
          bank_account?: string | null
          created_at?: string
          description?: string | null
          funded_from: string
          id?: string
          petty_cash_float_id: string
          recorded_by?: string
          replenished_date: string
          tenant_id: string
        }
        Update: {
          amount?: number
          bank_account?: string | null
          created_at?: string
          description?: string | null
          funded_from?: string
          id?: string
          petty_cash_float_id?: string
          recorded_by?: string
          replenished_date?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "petty_cash_replenishments_petty_cash_float_id_fkey"
            columns: ["petty_cash_float_id"]
            isOneToOne: false
            referencedRelation: "petty_cash_float_balances"
            referencedColumns: ["petty_cash_float_id"]
          },
          {
            foreignKeyName: "petty_cash_replenishments_petty_cash_float_id_fkey"
            columns: ["petty_cash_float_id"]
            isOneToOne: false
            referencedRelation: "petty_cash_floats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "petty_cash_replenishments_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "petty_cash_replenishments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_announcement_dismissals: {
        Row: {
          announcement_id: string
          dismissed_at: string
          user_id: string
        }
        Insert: {
          announcement_id: string
          dismissed_at?: string
          user_id: string
        }
        Update: {
          announcement_id?: string
          dismissed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_announcement_dismissals_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "platform_announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_announcements: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          dismissible: boolean
          ends_at: string | null
          id: string
          is_active: boolean
          link_label: string | null
          link_url: string | null
          severity: string
          starts_at: string
          tenant_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          body: string
          created_at?: string
          created_by?: string | null
          dismissible?: boolean
          ends_at?: string | null
          id?: string
          is_active?: boolean
          link_label?: string | null
          link_url?: string | null
          severity?: string
          starts_at?: string
          tenant_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          dismissible?: boolean
          ends_at?: string | null
          id?: string
          is_active?: boolean
          link_label?: string | null
          link_url?: string | null
          severity?: string
          starts_at?: string
          tenant_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_announcements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_audit_events: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          after: Json | null
          before: Json | null
          created_at: string
          id: string
          mfa_verified: boolean
          reason: string | null
          target_id: string | null
          target_type: string | null
          tenant_id: string | null
        }
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          mfa_verified?: boolean
          reason?: string | null
          target_id?: string | null
          target_type?: string | null
          tenant_id?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          mfa_verified?: boolean
          reason?: string | null
          target_id?: string | null
          target_type?: string | null
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_audit_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_digests: {
        Row: {
          attention_count: number
          delivered_at: string | null
          delivery_error: string | null
          delivery_status: string
          generated_at: string
          generated_by: string | null
          id: string
          payload: Json
          period_end: string
          period_start: string
          recipients: string[]
          trigger: string
        }
        Insert: {
          attention_count?: number
          delivered_at?: string | null
          delivery_error?: string | null
          delivery_status?: string
          generated_at?: string
          generated_by?: string | null
          id?: string
          payload: Json
          period_end: string
          period_start: string
          recipients?: string[]
          trigger?: string
        }
        Update: {
          attention_count?: number
          delivered_at?: string | null
          delivery_error?: string | null
          delivery_status?: string
          generated_at?: string
          generated_by?: string | null
          id?: string
          payload?: Json
          period_end?: string
          period_start?: string
          recipients?: string[]
          trigger?: string
        }
        Relationships: []
      }
      platform_feature_flags: {
        Row: {
          created_at: string
          default_enabled: boolean
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          default_enabled?: boolean
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          default_enabled?: boolean
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      platform_job_runs: {
        Row: {
          affected: number | null
          detail: string | null
          finished_at: string | null
          id: string
          job: string
          started_at: string
          status: string
          tenant_id: string | null
        }
        Insert: {
          affected?: number | null
          detail?: string | null
          finished_at?: string | null
          id?: string
          job: string
          started_at?: string
          status?: string
          tenant_id?: string | null
        }
        Update: {
          affected?: number | null
          detail?: string | null
          finished_at?: string | null
          id?: string
          job?: string
          started_at?: string
          status?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_job_runs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_module_activity_sources: {
        Row: {
          created_at: string
          module: string
          table_name: string
        }
        Insert: {
          created_at?: string
          module: string
          table_name: string
        }
        Update: {
          created_at?: string
          module?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_module_activity_sources_module_fkey"
            columns: ["module"]
            isOneToOne: false
            referencedRelation: "platform_modules"
            referencedColumns: ["key"]
          },
        ]
      }
      platform_modules: {
        Row: {
          created_at: string
          depends_on: string[]
          is_active: boolean
          key: string
          name: string
          route_base: string | null
          sort_order: number
          tenant_entitled: boolean
          tier: string
          updated_at: string
          vertical: string | null
        }
        Insert: {
          created_at?: string
          depends_on?: string[]
          is_active?: boolean
          key: string
          name: string
          route_base?: string | null
          sort_order?: number
          tenant_entitled?: boolean
          tier: string
          updated_at?: string
          vertical?: string | null
        }
        Update: {
          created_at?: string
          depends_on?: string[]
          is_active?: boolean
          key?: string
          name?: string
          route_base?: string | null
          sort_order?: number
          tenant_entitled?: boolean
          tier?: string
          updated_at?: string
          vertical?: string | null
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          branding: Json
          id: boolean
          notifications: Json
          security: Json
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          branding?: Json
          id?: boolean
          notifications?: Json
          security?: Json
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          branding?: Json
          id?: boolean
          notifications?: Json
          security?: Json
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      pmo_cost_entries: {
        Row: {
          amount: number
          category: string
          created_at: string
          created_by: string | null
          description: string
          entry_date: string
          id: string
          project_id: string
          reference_no: string | null
          tenant_id: string
        }
        Insert: {
          amount: number
          category?: string
          created_at?: string
          created_by?: string | null
          description: string
          entry_date?: string
          id?: string
          project_id: string
          reference_no?: string | null
          tenant_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string
          entry_date?: string
          id?: string
          project_id?: string
          reference_no?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_cost_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_cost_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pmo_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_cost_entries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_milestones: {
        Row: {
          completion_percent: number
          created_at: string
          due_date: string | null
          id: string
          project_id: string
          status: string
          tenant_id: string
          title: string
          updated_at: string
        }
        Insert: {
          completion_percent?: number
          created_at?: string
          due_date?: string | null
          id?: string
          project_id: string
          status?: string
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          completion_percent?: number
          created_at?: string
          due_date?: string | null
          id?: string
          project_id?: string
          status?: string
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pmo_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_milestones_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_project_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_project_categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_project_decisions: {
        Row: {
          created_at: string
          decided_by: string
          decision: string
          id: string
          notes: string | null
          project_id: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          decided_by: string
          decision: string
          id?: string
          notes?: string | null
          project_id: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          decided_by?: string
          decision?: string
          id?: string
          notes?: string | null
          project_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_project_decisions_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_project_decisions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pmo_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_project_decisions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_projects: {
        Row: {
          budget: number | null
          category_id: string | null
          client_name: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          end_date: string | null
          id: string
          manager_id: string | null
          name: string
          project_no: string
          start_date: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          budget?: number | null
          category_id?: string | null
          client_name?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          end_date?: string | null
          id?: string
          manager_id?: string | null
          name: string
          project_no: string
          start_date?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          budget?: number | null
          category_id?: string | null
          client_name?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          end_date?: string | null
          id?: string
          manager_id?: string | null
          name?: string
          project_no?: string
          start_date?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_projects_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "pmo_project_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_projects_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_projects_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_projects_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_resource_allocations: {
        Row: {
          allocation_percent: number
          created_at: string
          employee_id: string | null
          end_date: string | null
          hourly_rate: number | null
          id: string
          project_id: string | null
          start_date: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          allocation_percent?: number
          created_at?: string
          employee_id?: string | null
          end_date?: string | null
          hourly_rate?: number | null
          id?: string
          project_id?: string | null
          start_date?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          allocation_percent?: number
          created_at?: string
          employee_id?: string | null
          end_date?: string | null
          hourly_rate?: number | null
          id?: string
          project_id?: string | null
          start_date?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_resource_allocations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "hr_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_resource_allocations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pmo_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_resource_allocations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_task_dependencies: {
        Row: {
          created_at: string
          id: string
          predecessor_task_id: string
          successor_task_id: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          predecessor_task_id: string
          successor_task_id: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          predecessor_task_id?: string
          successor_task_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_task_dependencies_predecessor_task_id_fkey"
            columns: ["predecessor_task_id"]
            isOneToOne: false
            referencedRelation: "pmo_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_task_dependencies_successor_task_id_fkey"
            columns: ["successor_task_id"]
            isOneToOne: false
            referencedRelation: "pmo_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_task_dependencies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_task_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_task_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_tasks: {
        Row: {
          assignee_id: string | null
          completion_percent: number
          created_at: string
          due_date: string | null
          id: string
          priority: string
          project_id: string | null
          start_date: string | null
          status: string
          tenant_id: string
          title: string
          type_id: string | null
          updated_at: string
        }
        Insert: {
          assignee_id?: string | null
          completion_percent?: number
          created_at?: string
          due_date?: string | null
          id?: string
          priority?: string
          project_id?: string | null
          start_date?: string | null
          status?: string
          tenant_id: string
          title: string
          type_id?: string | null
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          completion_percent?: number
          created_at?: string
          due_date?: string | null
          id?: string
          priority?: string
          project_id?: string | null
          start_date?: string | null
          status?: string
          tenant_id?: string
          title?: string
          type_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_tasks_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pmo_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_tasks_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_tasks_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "pmo_task_types"
            referencedColumns: ["id"]
          },
        ]
      }
      pmo_time_entries: {
        Row: {
          created_at: string
          entry_date: string
          hourly_rate: number | null
          hours: number
          id: string
          note: string | null
          project_id: string
          task_id: string | null
          tenant_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          entry_date?: string
          hourly_rate?: number | null
          hours: number
          id?: string
          note?: string | null
          project_id: string
          task_id?: string | null
          tenant_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          entry_date?: string
          hourly_rate?: number | null
          hours?: number
          id?: string
          note?: string | null
          project_id?: string
          task_id?: string | null
          tenant_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pmo_time_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pmo_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_time_entries_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "pmo_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_time_entries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pmo_time_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      po_edits: {
        Row: {
          changes: Json
          edited_at: string
          edited_by: string
          id: string
          purchase_order_id: string
          reason: string
        }
        Insert: {
          changes: Json
          edited_at?: string
          edited_by: string
          id?: string
          purchase_order_id: string
          reason: string
        }
        Update: {
          changes?: Json
          edited_at?: string
          edited_by?: string
          id?: string
          purchase_order_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "po_edits_edited_by_fkey"
            columns: ["edited_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "po_edits_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "po_edits_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["purchase_order_id"]
          },
        ]
      }
      priority_levels: {
        Row: {
          code: string
          color: string
          id: string
          label: string
          sort_order: number
          tenant_id: string
        }
        Insert: {
          code: string
          color?: string
          id?: string
          label: string
          sort_order?: number
          tenant_id: string
        }
        Update: {
          code?: string
          color?: string
          id?: string
          label?: string
          sort_order?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "priority_levels_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      problem_tickets: {
        Row: {
          linked_at: string
          problem_id: string
          tenant_id: string
          ticket_id: string
        }
        Insert: {
          linked_at?: string
          problem_id: string
          tenant_id: string
          ticket_id: string
        }
        Update: {
          linked_at?: string
          problem_id?: string
          tenant_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "problem_tickets_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problem_tickets_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problem_tickets_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "it_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      problems: {
        Row: {
          assigned_to: string | null
          category: string | null
          closed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          priority: string
          problem_number: string | null
          resolved_at: string | null
          root_cause: string | null
          status: string
          tenant_id: string
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          category?: string | null
          closed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          priority?: string
          problem_number?: string | null
          resolved_at?: string | null
          root_cause?: string | null
          status?: string
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          closed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          priority?: string
          problem_number?: string | null
          resolved_at?: string | null
          root_cause?: string | null
          status?: string
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "problems_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          amount: number
          completed_at: string | null
          currency: string
          delivered_at: string | null
          generated_at: string
          generated_by: string
          id: string
          initial_po_number: string | null
          payment_conditions: string | null
          pdf_generated_at: string | null
          pdf_storage_path: string | null
          po_number: string
          project_sap_no: string | null
          request_id: string
          shared_with_supplier: boolean
          terms_of_delivery: string | null
          vendor_account_id: string | null
          vendor_name: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          currency?: string
          delivered_at?: string | null
          generated_at?: string
          generated_by: string
          id?: string
          initial_po_number?: string | null
          payment_conditions?: string | null
          pdf_generated_at?: string | null
          pdf_storage_path?: string | null
          po_number: string
          project_sap_no?: string | null
          request_id: string
          shared_with_supplier?: boolean
          terms_of_delivery?: string | null
          vendor_account_id?: string | null
          vendor_name: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          currency?: string
          delivered_at?: string | null
          generated_at?: string
          generated_by?: string
          id?: string
          initial_po_number?: string | null
          payment_conditions?: string | null
          pdf_generated_at?: string | null
          pdf_storage_path?: string | null
          po_number?: string
          project_sap_no?: string | null
          request_id?: string
          shared_with_supplier?: boolean
          terms_of_delivery?: string | null
          vendor_account_id?: string | null
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["request_id"]
          },
          {
            foreignKeyName: "purchase_orders_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "purchase_orders_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
        ]
      }
      receivable_invoices: {
        Row: {
          amount_incl_vat: number
          client_account_id: string | null
          cost_center_id: string | null
          created_at: string
          currency: string
          description: string | null
          due_date: string | null
          id: string
          invoice_date: string
          invoice_number: string
          organization_id: string
          prf_oif_number: string
          recorded_by: string
          status: string
          tenant_id: string
          updated_at: string
          vat_amount: number
        }
        Insert: {
          amount_incl_vat: number
          client_account_id?: string | null
          cost_center_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string | null
          id?: string
          invoice_date: string
          invoice_number: string
          organization_id: string
          prf_oif_number: string
          recorded_by?: string
          status?: string
          tenant_id: string
          updated_at?: string
          vat_amount?: number
        }
        Update: {
          amount_incl_vat?: number
          client_account_id?: string | null
          cost_center_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          organization_id?: string
          prf_oif_number?: string
          recorded_by?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          vat_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "receivable_invoices_client_account_id_fkey"
            columns: ["client_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivable_invoices_client_account_id_fkey"
            columns: ["client_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "receivable_invoices_client_account_id_fkey"
            columns: ["client_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "receivable_invoices_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivable_invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivable_invoices_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivable_invoices_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_approval_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string
          effective_from: string
          effective_to: string | null
          id: string
          responsibility: string
          scope: string
          scope_value: string
          tenant_id: string
          user_id: string
          withdrawn_at: string | null
          withdrawn_by: string | null
          withdrawn_reason: string | null
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string
          effective_from: string
          effective_to?: string | null
          id?: string
          responsibility: string
          scope: string
          scope_value: string
          tenant_id: string
          user_id: string
          withdrawn_at?: string | null
          withdrawn_by?: string | null
          withdrawn_reason?: string | null
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          effective_from?: string
          effective_to?: string | null
          id?: string
          responsibility?: string
          scope?: string
          scope_value?: string
          tenant_id?: string
          user_id?: string
          withdrawn_at?: string | null
          withdrawn_by?: string | null
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reg_approval_assignment_user"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_approval_assignments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_parameter_definitions: {
        Row: {
          category: string
          class_scoped: boolean
          created_at: string
          description: string
          key: string
          value_type: string
        }
        Insert: {
          category: string
          class_scoped?: boolean
          created_at?: string
          description: string
          key: string
          value_type: string
        }
        Update: {
          category?: string
          class_scoped?: boolean
          created_at?: string
          description?: string
          key?: string
          value_type?: string
        }
        Relationships: []
      }
      regulatory_parameter_events: {
        Row: {
          actor: string | null
          created_at: string
          detail: string | null
          event: string
          id: string
          parameter_id: string
          tenant_id: string
        }
        Insert: {
          actor?: string | null
          created_at?: string
          detail?: string | null
          event: string
          id?: string
          parameter_id: string
          tenant_id: string
        }
        Update: {
          actor?: string | null
          created_at?: string
          detail?: string | null
          event?: string
          id?: string
          parameter_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_parameter_events_parameter_id_fkey"
            columns: ["parameter_id"]
            isOneToOne: false
            referencedRelation: "regulatory_parameters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_parameter_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_parameters: {
        Row: {
          applies_to: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          id: string
          parameter_key: string
          retired_reason: string | null
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          value_num: number | null
          value_text: string | null
        }
        Insert: {
          applies_to?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          effective_from: string
          effective_to?: string | null
          id?: string
          parameter_key: string
          retired_reason?: string | null
          source_ref: string
          status?: string
          tenant_id: string
          updated_at?: string
          value_num?: number | null
          value_text?: string | null
        }
        Update: {
          applies_to?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          effective_from?: string
          effective_to?: string | null
          id?: string
          parameter_key?: string
          retired_reason?: string | null
          source_ref?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          value_num?: number | null
          value_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_parameters_parameter_key_fkey"
            columns: ["parameter_key"]
            isOneToOne: false
            referencedRelation: "regulatory_parameter_definitions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "regulatory_parameters_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      request_line_items: {
        Row: {
          cost_code: string | null
          created_at: string
          currency: string
          group_code: string | null
          id: string
          material_service: string
          place_of_use: string | null
          quantity: number
          request_id: string
          total: number | null
          unit_price: number | null
        }
        Insert: {
          cost_code?: string | null
          created_at?: string
          currency?: string
          group_code?: string | null
          id?: string
          material_service: string
          place_of_use?: string | null
          quantity: number
          request_id: string
          total?: number | null
          unit_price?: number | null
        }
        Update: {
          cost_code?: string | null
          created_at?: string
          currency?: string
          group_code?: string | null
          id?: string
          material_service?: string
          place_of_use?: string | null
          quantity?: number
          request_id?: string
          total?: number | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "request_line_items_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_line_items_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["request_id"]
          },
        ]
      }
      request_offers: {
        Row: {
          id: string
          is_selected: boolean
          quantity: number
          quotation_amount: number
          request_id: string
          submitted_at: string
          submitted_by: string
          vendor_account_id: string | null
          vendor_name: string
        }
        Insert: {
          id?: string
          is_selected?: boolean
          quantity?: number
          quotation_amount: number
          request_id: string
          submitted_at?: string
          submitted_by: string
          vendor_account_id?: string | null
          vendor_name: string
        }
        Update: {
          id?: string
          is_selected?: boolean
          quantity?: number
          quotation_amount?: number
          request_id?: string
          submitted_at?: string
          submitted_by?: string
          vendor_account_id?: string | null
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_offers_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_offers_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["request_id"]
          },
          {
            foreignKeyName: "request_offers_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_offers_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_offers_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "request_offers_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
        ]
      }
      requests: {
        Row: {
          cost_center_id: string | null
          created_at: string
          current_stage_id: string | null
          delivery_date: string | null
          department_id: string
          id: string
          item_description: string
          mr_number: string
          organization_id: string | null
          quantity: number
          replaces_request_id: string | null
          requester_id: string
          status: string
          subcontractor: string | null
          tenant_id: string
          updated_at: string
        }
        Insert: {
          cost_center_id?: string | null
          created_at?: string
          current_stage_id?: string | null
          delivery_date?: string | null
          department_id: string
          id?: string
          item_description: string
          mr_number: string
          organization_id?: string | null
          quantity?: number
          replaces_request_id?: string | null
          requester_id: string
          status?: string
          subcontractor?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          cost_center_id?: string | null
          created_at?: string
          current_stage_id?: string | null
          delivery_date?: string | null
          department_id?: string
          id?: string
          item_description?: string
          mr_number?: string
          organization_id?: string | null
          quantity?: number
          replaces_request_id?: string | null
          requester_id?: string
          status?: string
          subcontractor?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requests_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_current_stage_id_fkey"
            columns: ["current_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_replaces_request_id_fkey"
            columns: ["replaces_request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_replaces_request_id_fkey"
            columns: ["replaces_request_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["request_id"]
          },
          {
            foreignKeyName: "requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sap_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          purchase_order_id: string
          recorded_by: string
          sap_reference: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          purchase_order_id: string
          recorded_by?: string
          sap_reference?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          purchase_order_id?: string
          recorded_by?: string
          sap_reference?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sap_payments_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sap_payments_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["purchase_order_id"]
          },
          {
            foreignKeyName: "sap_payments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sla_policies: {
        Row: {
          description: string | null
          id: string
          priority: string
          target_hours: number
          tenant_id: string
          updated_at: string
        }
        Insert: {
          description?: string | null
          id?: string
          priority: string
          target_hours: number
          tenant_id: string
          updated_at?: string
        }
        Update: {
          description?: string | null
          id?: string
          priority?: string
          target_hours?: number
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sla_policies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_roles: {
        Row: {
          created_at: string
          id: string
          module: string
          role: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          module: string
          role: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          module?: string
          role?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_roles_module_fkey"
            columns: ["module"]
            isOneToOne: false
            referencedRelation: "platform_modules"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "staff_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      statutory_rate_tables: {
        Row: {
          band_order: number
          base_tax: number
          created_at: string
          effective_date: string
          id: string
          lower_bound: number
          rate: number
          rate_type: string
          tenant_id: string
          upper_bound: number | null
        }
        Insert: {
          band_order?: number
          base_tax?: number
          created_at?: string
          effective_date: string
          id?: string
          lower_bound?: number
          rate: number
          rate_type: string
          tenant_id: string
          upper_bound?: number | null
        }
        Update: {
          band_order?: number
          base_tax?: number
          created_at?: string
          effective_date?: string
          id?: string
          lower_bound?: number
          rate?: number
          rate_type?: string
          tenant_id?: string
          upper_bound?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "statutory_rate_tables_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_balances: {
        Row: {
          id: string
          material_catalog_id: string | null
          material_name: string
          quantity_on_hand: number
          stock_key: string | null
          tenant_id: string
          unit: string | null
          updated_at: string
          warehouse_id: string
        }
        Insert: {
          id?: string
          material_catalog_id?: string | null
          material_name: string
          quantity_on_hand?: number
          stock_key?: string | null
          tenant_id: string
          unit?: string | null
          updated_at?: string
          warehouse_id: string
        }
        Update: {
          id?: string
          material_catalog_id?: string | null
          material_name?: string
          quantity_on_hand?: number
          stock_key?: string | null
          tenant_id?: string
          unit?: string | null
          updated_at?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_balances_material_catalog_id_fkey"
            columns: ["material_catalog_id"]
            isOneToOne: false
            referencedRelation: "material_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_balances_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_balances_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          id: string
          material_catalog_id: string | null
          material_name: string
          movement_type: string
          occurred_at: string
          quantity: number
          recorded_by: string
          reference_id: string
          reference_type: string
          tenant_id: string
          unit: string | null
          warehouse_id: string
        }
        Insert: {
          id?: string
          material_catalog_id?: string | null
          material_name: string
          movement_type: string
          occurred_at?: string
          quantity: number
          recorded_by: string
          reference_id: string
          reference_type: string
          tenant_id: string
          unit?: string | null
          warehouse_id: string
        }
        Update: {
          id?: string
          material_catalog_id?: string | null
          material_name?: string
          movement_type?: string
          occurred_at?: string
          quantity?: number
          recorded_by?: string
          reference_id?: string
          reference_type?: string
          tenant_id?: string
          unit?: string | null
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_material_catalog_id_fkey"
            columns: ["material_catalog_id"]
            isOneToOne: false
            referencedRelation: "material_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_invoices: {
        Row: {
          amount_incl_vat: number
          cost_center_id: string | null
          created_at: string
          currency: string
          description: string | null
          due_date: string | null
          id: string
          invoice_date: string
          invoice_number: string
          invoice_type: string | null
          organization_id: string
          prf_oif_number: string
          purchase_order_id: string | null
          recorded_by: string
          tenant_id: string
          updated_at: string
          vat_amount: number
          vendor_account_id: string | null
          wht_amount: number
          wht_rate: number | null
        }
        Insert: {
          amount_incl_vat: number
          cost_center_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string | null
          id?: string
          invoice_date: string
          invoice_number: string
          invoice_type?: string | null
          organization_id: string
          prf_oif_number: string
          purchase_order_id?: string | null
          recorded_by?: string
          tenant_id: string
          updated_at?: string
          vat_amount?: number
          vendor_account_id?: string | null
          wht_amount?: number
          wht_rate?: number | null
        }
        Update: {
          amount_incl_vat?: number
          cost_center_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          invoice_type?: string | null
          organization_id?: string
          prf_oif_number?: string
          purchase_order_id?: string | null
          recorded_by?: string
          tenant_id?: string
          updated_at?: string
          vat_amount?: number
          vendor_account_id?: string | null
          wht_amount?: number
          wht_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_invoices_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["purchase_order_id"]
          },
          {
            foreignKeyName: "supplier_invoices_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "supplier_invoices_vendor_account_id_fkey"
            columns: ["vendor_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
        ]
      }
      support_team_members: {
        Row: {
          added_at: string
          team_id: string
          user_id: string
        }
        Insert: {
          added_at?: string
          team_id: string
          user_id: string
        }
        Update: {
          added_at?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "support_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      support_teams: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_teams_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sustainability_audits: {
        Row: {
          audit_date: string | null
          created_at: string
          created_by: string | null
          findings: string | null
          id: string
          status: string
          tenant_id: string
          title: string
          type: string | null
        }
        Insert: {
          audit_date?: string | null
          created_at?: string
          created_by?: string | null
          findings?: string | null
          id?: string
          status?: string
          tenant_id: string
          title: string
          type?: string | null
        }
        Update: {
          audit_date?: string | null
          created_at?: string
          created_by?: string | null
          findings?: string | null
          id?: string
          status?: string
          tenant_id?: string
          title?: string
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sustainability_audits_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sustainability_audits_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sustainability_certifications: {
        Row: {
          created_at: string
          created_by: string | null
          expiry_date: string | null
          id: string
          issue_date: string | null
          name: string
          renewal_reminded_at: string | null
          standard: string | null
          status: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          expiry_date?: string | null
          id?: string
          issue_date?: string | null
          name: string
          renewal_reminded_at?: string | null
          standard?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expiry_date?: string | null
          id?: string
          issue_date?: string | null
          name?: string
          renewal_reminded_at?: string | null
          standard?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sustainability_certifications_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sustainability_certifications_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sustainability_initiative_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sustainability_initiative_categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sustainability_initiatives: {
        Row: {
          category_id: string | null
          created_at: string
          created_by: string | null
          current_value: number | null
          description: string | null
          end_date: string | null
          id: string
          owner: string | null
          start_date: string | null
          status: string
          target_value: number | null
          tenant_id: string
          title: string
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          current_value?: number | null
          description?: string | null
          end_date?: string | null
          id?: string
          owner?: string | null
          start_date?: string | null
          status?: string
          target_value?: number | null
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          current_value?: number | null
          description?: string | null
          end_date?: string | null
          id?: string
          owner?: string | null
          start_date?: string | null
          status?: string
          target_value?: number | null
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sustainability_initiatives_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "sustainability_initiative_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sustainability_initiatives_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sustainability_initiatives_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sustainability_metric_types: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
          type: string
          unit: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
          type?: string
          unit?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
          type?: string
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sustainability_metric_types_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sustainability_metrics: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          metric_type_id: string | null
          notes: string | null
          recorded_date: string
          tenant_id: string
          type: string
          unit: string | null
          value: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          metric_type_id?: string | null
          notes?: string | null
          recorded_date?: string
          tenant_id: string
          type?: string
          unit?: string | null
          value: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          metric_type_id?: string | null
          notes?: string | null
          recorded_date?: string
          tenant_id?: string
          type?: string
          unit?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "sustainability_metrics_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sustainability_metrics_metric_type_id_fkey"
            columns: ["metric_type_id"]
            isOneToOne: false
            referencedRelation: "sustainability_metric_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sustainability_metrics_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_feature_flags: {
        Row: {
          enabled: boolean
          flag_key: string
          note: string | null
          tenant_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          enabled: boolean
          flag_key: string
          note?: string | null
          tenant_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          flag_key?: string
          note?: string | null
          tenant_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tenant_feature_flags_flag_key_fkey"
            columns: ["flag_key"]
            isOneToOne: false
            referencedRelation: "platform_feature_flags"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "tenant_feature_flags_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_ledger_settings: {
        Row: {
          functional_currency: string
          set_at: string
          tenant_id: string
        }
        Insert: {
          functional_currency: string
          set_at?: string
          tenant_id: string
        }
        Update: {
          functional_currency?: string
          set_at?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_ledger_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_modules: {
        Row: {
          enabled_at: string
          enabled_by: string | null
          module: string
          tenant_id: string
        }
        Insert: {
          enabled_at?: string
          enabled_by?: string | null
          module: string
          tenant_id: string
        }
        Update: {
          enabled_at?: string
          enabled_by?: string | null
          module?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_modules_enabled_by_fkey"
            columns: ["enabled_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_modules_module_fkey"
            columns: ["module"]
            isOneToOne: false
            referencedRelation: "platform_modules"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "tenant_modules_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_notes: {
        Row: {
          author_email: string | null
          author_id: string | null
          body: string
          created_at: string
          id: string
          tenant_id: string
        }
        Insert: {
          author_email?: string | null
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          tenant_id: string
        }
        Update: {
          author_email?: string | null
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_notes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          address: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          country: string
          created_at: string
          created_by: string | null
          id: string
          industry_template: string
          ins_opening_accepted_at: string | null
          ins_opening_posted_at: string | null
          ins_opening_reopen_reason: string | null
          ins_opening_reopened_at: string | null
          name: string
          plan: string
          read_only: boolean
          read_only_reason: string | null
          read_only_since: string | null
          renews_at: string | null
          seat_limit: number | null
          status: string
          status_changed_at: string | null
          subscription_status: string
          tax_id: string | null
          trial_ends_at: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          id?: string
          industry_template?: string
          ins_opening_accepted_at?: string | null
          ins_opening_posted_at?: string | null
          ins_opening_reopen_reason?: string | null
          ins_opening_reopened_at?: string | null
          name: string
          plan?: string
          read_only?: boolean
          read_only_reason?: string | null
          read_only_since?: string | null
          renews_at?: string | null
          seat_limit?: number | null
          status?: string
          status_changed_at?: string | null
          subscription_status?: string
          tax_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          id?: string
          industry_template?: string
          ins_opening_accepted_at?: string | null
          ins_opening_posted_at?: string | null
          ins_opening_reopen_reason?: string | null
          ins_opening_reopened_at?: string | null
          name?: string
          plan?: string
          read_only?: boolean
          read_only_reason?: string | null
          read_only_since?: string | null
          renews_at?: string | null
          seat_limit?: number | null
          status?: string
          status_changed_at?: string | null
          subscription_status?: string
          tax_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenants_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_categories: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          tenant_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_group_members: {
        Row: {
          added_at: string
          group_id: string
          user_id: string
        }
        Insert: {
          added_at?: string
          group_id: string
          user_id: string
        }
        Update: {
          added_at?: string
          group_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "user_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_groups: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_groups_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouses: {
        Row: {
          code: string | null
          created_at: string
          created_by: string | null
          department_id: string | null
          id: string
          is_active: boolean
          name: string
          project_label: string | null
          tenant_id: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          id?: string
          is_active?: boolean
          name: string
          project_label?: string | null
          tenant_id: string
        }
        Update: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          id?: string
          is_active?: boolean
          name?: string
          project_label?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "warehouses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouses_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouses_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_stages: {
        Row: {
          applies_to: string
          approver_role: string
          blocks_offer_submitter_approval: boolean
          created_at: string
          currency: string | null
          id: string
          is_active: boolean
          is_finance_terminal_stage: boolean
          name: string
          next_stage_high_id: string | null
          next_stage_low_id: string | null
          requires_offer_entry: boolean
          requires_offer_selection: boolean
          sequence_order: number
          tenant_id: string
          threshold_amount: number | null
        }
        Insert: {
          applies_to?: string
          approver_role: string
          blocks_offer_submitter_approval?: boolean
          created_at?: string
          currency?: string | null
          id?: string
          is_active?: boolean
          is_finance_terminal_stage?: boolean
          name: string
          next_stage_high_id?: string | null
          next_stage_low_id?: string | null
          requires_offer_entry?: boolean
          requires_offer_selection?: boolean
          sequence_order: number
          tenant_id: string
          threshold_amount?: number | null
        }
        Update: {
          applies_to?: string
          approver_role?: string
          blocks_offer_submitter_approval?: boolean
          created_at?: string
          currency?: string | null
          id?: string
          is_active?: boolean
          is_finance_terminal_stage?: boolean
          name?: string
          next_stage_high_id?: string | null
          next_stage_low_id?: string | null
          requires_offer_entry?: boolean
          requires_offer_selection?: boolean
          sequence_order?: number
          tenant_id?: string
          threshold_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "workflow_stages_next_stage_high_id_fkey"
            columns: ["next_stage_high_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_stages_next_stage_low_id_fkey"
            columns: ["next_stage_low_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_stages_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      bank_adjustment_exceptions: {
        Row: {
          adjustment_id: string | null
          amount: number | null
          approval_date: string | null
          approval_mode: string | null
          approver_email: string | null
          approver_id: string | null
          approver_name: string | null
          bank_account: string | null
          bank_line_description: string | null
          bank_line_reference: string | null
          bank_statement_line_id: string | null
          counter_account_code: string | null
          counter_account_id: string | null
          counter_account_name: string | null
          created_at: string | null
          created_by: string | null
          created_by_email: string | null
          created_by_name: string | null
          currency: string | null
          description_reason: string | null
          direction: string | null
          kind: string | null
          posting_journal_reference: string | null
          rejection_reason: string | null
          reversal_journal_entry_id: string | null
          reversed_at: string | null
          reverses_adjustment_id: string | null
          reworked_from: string | null
          self_approved: boolean | null
          status: string | null
          tenant_id: string | null
          transaction_date: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "bank_statement_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "v_bank_possible_double_entries"
            referencedColumns: ["statement_line_id"]
          },
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "v_bank_statement_unmatched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_counter_account_id_fkey"
            columns: ["counter_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_counter_account_id_fkey"
            columns: ["counter_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "bank_adjustments_journal_entry_id_fkey"
            columns: ["posting_journal_reference"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reversal_journal_entry_id_fkey"
            columns: ["reversal_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_exceptions"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_register"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_unusual_accounts"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_exceptions"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_register"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_unusual_accounts"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_adjustment_register: {
        Row: {
          adjustment_id: string | null
          amount: number | null
          approval_date: string | null
          approval_mode: string | null
          approver_email: string | null
          approver_id: string | null
          approver_name: string | null
          bank_account: string | null
          bank_line_description: string | null
          bank_line_reference: string | null
          bank_statement_line_id: string | null
          counter_account_code: string | null
          counter_account_id: string | null
          counter_account_name: string | null
          created_at: string | null
          created_by: string | null
          created_by_email: string | null
          created_by_name: string | null
          currency: string | null
          description_reason: string | null
          direction: string | null
          kind: string | null
          posting_journal_reference: string | null
          rejection_reason: string | null
          reversal_journal_entry_id: string | null
          reversed_at: string | null
          reverses_adjustment_id: string | null
          reworked_from: string | null
          self_approved: boolean | null
          status: string | null
          tenant_id: string | null
          transaction_date: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "bank_statement_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "v_bank_possible_double_entries"
            referencedColumns: ["statement_line_id"]
          },
          {
            foreignKeyName: "bank_adjustments_bank_statement_line_id_fkey"
            columns: ["bank_statement_line_id"]
            isOneToOne: false
            referencedRelation: "v_bank_statement_unmatched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_counter_account_id_fkey"
            columns: ["counter_account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_counter_account_id_fkey"
            columns: ["counter_account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "bank_adjustments_journal_entry_id_fkey"
            columns: ["posting_journal_reference"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reversal_journal_entry_id_fkey"
            columns: ["reversal_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_exceptions"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_register"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_unusual_accounts"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reverses_adjustment_id_fkey"
            columns: ["reverses_adjustment_id"]
            isOneToOne: false
            referencedRelation: "bank_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_exceptions"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_register"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustment_unusual_accounts"
            referencedColumns: ["adjustment_id"]
          },
          {
            foreignKeyName: "bank_adjustments_reworked_from_fkey"
            columns: ["reworked_from"]
            isOneToOne: false
            referencedRelation: "bank_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_adjustment_unusual_accounts: {
        Row: {
          adjustment_id: string | null
          amount: number | null
          approval_date: string | null
          approver_name: string | null
          bank_account: string | null
          counter_account_code: string | null
          counter_account_name: string | null
          created_by_name: string | null
          currency: string | null
          direction: string | null
          posting_journal_reference: string | null
          reason: string | null
          self_approved: boolean | null
          statement_date: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_adjustments_journal_entry_id_fkey"
            columns: ["posting_journal_reference"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_adjustments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_open_item_balances: {
        Row: {
          allocated_amount: number | null
          amount: number | null
          base_outstanding_amount: number | null
          control_role: string | null
          credited_amount: number | null
          currency: string | null
          description: string | null
          disposed_amount: number | null
          document_date: string | null
          document_no: string | null
          due_date: string | null
          fx_rate: number | null
          id: string | null
          outstanding_amount: number | null
          party_account_id: string | null
          settlement_status: string | null
          side: string | null
          source_id: string | null
          source_type: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_open_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_open_item_consumption_v: {
        Row: {
          allocated_amount: number | null
          consumed_amount: number | null
          credited_amount: number | null
          disposed_amount: number | null
          open_item_id: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_open_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_unregistered_bank_accounts: {
        Row: {
          last_seen_on: string | null
          name: string | null
          row_count: number | null
          sources: string[] | null
          tenant_id: string | null
        }
        Relationships: []
      }
      hr_employee_current_compensation: {
        Row: {
          basic_salary: number | null
          contract_reference: string | null
          currency: string | null
          effective_date: string | null
          employee_id: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hr_employee_compensation_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "hr_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_employee_compensation_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_broker_fee_tax_report: {
        Row: {
          charge_id: string | null
          currency: string | null
          description: string | null
          fee_amount: number | null
          invoice_date: string | null
          invoice_line_total: number | null
          journal_entry_id: string | null
          policy_id: string | null
          policy_no: string | null
          tenant_id: string | null
          vat_amount: number | null
          vat_mode: string | null
          vat_rate_pct: number | null
        }
        Relationships: []
      }
      ins_claim_cash_position: {
        Row: {
          approved_amount: number | null
          claim_id: string | null
          claim_no: string | null
          due_from_insurer: number | null
          held_for_client: number | null
          paid_amount: number | null
          paid_by_insurer_direct: number | null
          paid_to_client: number | null
          payment_mode: string | null
          received_from_insurer: number | null
          status: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_claims_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_client_statement: {
        Row: {
          balance_amount: number | null
          billed_amount: number | null
          bound_date: string | null
          broker_fee_amount: number | null
          broker_fee_vat_amount: number | null
          client_id: string | null
          client_name: string | null
          currency: string | null
          expiry_date: string | null
          policy_id: string | null
          policy_no: string | null
          received_amount: number | null
          status: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_policies_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "ins_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_commission_ledger: {
        Row: {
          allocated_premium: number | null
          amount: number | null
          cancellation_id: string | null
          client_id: string | null
          commission_rate_pct: number | null
          created_at: string | null
          earned_commission: number | null
          earned_on: string | null
          id: string | null
          insurer_id: string | null
          insurer_share_id: string | null
          policy_id: string | null
          policy_no: string | null
          status: string | null
          tenant_id: string | null
          transfer_date: string | null
          transfer_id: string | null
          transfer_no: string | null
          untransferred_commission: number | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_commission_entries_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_client_statement"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_commission_entries_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_policies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_entries_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_production_book"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_commission_entries_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "ins_renewal_pipeline"
            referencedColumns: ["policy_id"]
          },
          {
            foreignKeyName: "ins_commission_entries_share_fk"
            columns: ["tenant_id", "insurer_share_id"]
            isOneToOne: false
            referencedRelation: "ins_policy_insurer_shares"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_commission_entries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_commission_entries_transfer_fk"
            columns: ["tenant_id", "transfer_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_transfers"
            referencedColumns: ["tenant_id", "id"]
          },
          {
            foreignKeyName: "ins_policies_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "ins_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_commission_position: {
        Row: {
          earned_in_client_money: number | null
          tenant_id: string | null
          transferred_amount: number | null
          unearned_amount: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_commission_entries_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_policy_cash_items: {
        Row: {
          control_role: string | null
          id: string | null
          insurer_share_id: string | null
          party_account_id: string | null
          side: string | null
          source_id: string | null
          source_type: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_open_items_party_account_id_fkey"
            columns: ["party_account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "fin_open_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_production_book: {
        Row: {
          agent_id: string | null
          agent_name: string | null
          bound_date: string | null
          branch_id: string | null
          branch_name: string | null
          client_id: string | null
          client_name: string | null
          commission_amount: number | null
          currency: string | null
          gross_premium: number | null
          insurer_id: string | null
          insurer_name: string | null
          net_premium_to_insurer: number | null
          policy_id: string | null
          policy_no: string | null
          product_line_id: string | null
          product_line_name: string | null
          status: string | null
          tenant_id: string | null
          transaction_type: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_policies_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ins_intermediaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "ins_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_insurer_id_fkey"
            columns: ["insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_product_line_id_fkey"
            columns: ["product_line_id"]
            isOneToOne: false
            referencedRelation: "ins_product_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ins_renewal_pipeline: {
        Row: {
          client_name: string | null
          commission_rate_pct: number | null
          currency: string | null
          days_to_expiry: number | null
          expiry_date: string | null
          gross_premium: number | null
          inception_date: string | null
          ins_client_id: string | null
          insurer_id: string | null
          insurer_name: string | null
          policy_id: string | null
          policy_no: string | null
          product_line_id: string | null
          product_name: string | null
          renewal_draft_id: string | null
          renewal_outcome: string | null
          renewal_outcome_reason: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ins_policies_client_id_fkey"
            columns: ["ins_client_id"]
            isOneToOne: false
            referencedRelation: "ins_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_insurer_id_fkey"
            columns: ["insurer_id"]
            isOneToOne: false
            referencedRelation: "ins_insurers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_product_line_id_fkey"
            columns: ["product_line_id"]
            isOneToOne: false
            referencedRelation: "ins_product_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ins_policies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      line_item_receipt_status: {
        Row: {
          last_received_at: string | null
          line_item_id: string | null
          material_service: string | null
          ordered_qty: number | null
          receipt_status: string | null
          received_qty: number | null
          request_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "request_line_items_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_line_items_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "v_request_tracking"
            referencedColumns: ["request_id"]
          },
        ]
      }
      petty_cash_float_balances: {
        Row: {
          ceiling_amount: number | null
          cost_center_id: string | null
          currency: string | null
          current_balance: number | null
          custodian_user_id: string | null
          float_name: string | null
          is_active: boolean | null
          petty_cash_float_id: string | null
          tenant_id: string | null
          total_replenished: number | null
          total_spent: number | null
        }
        Relationships: [
          {
            foreignKeyName: "petty_cash_floats_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "petty_cash_floats_custodian_user_id_fkey"
            columns: ["custodian_user_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "petty_cash_floats_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_account_ledger: {
        Row: {
          account_id: string | null
          base_credit: number | null
          base_debit: number | null
          credit: number | null
          currency: string | null
          debit: number | null
          fx_rate: number | null
          reference_no: string | null
          source_id: string | null
          source_type: string | null
          tenant_id: string | null
          transaction_date: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entry_lines_gl_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "gl_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_gl_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "journal_entry_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_advance_payments: {
        Row: {
          account_code: string | null
          account_id: string | null
          account_name: string | null
          amount: number | null
          currency: string | null
          description: string | null
          direction: string | null
          id: string | null
          payment_date: string | null
          payment_method: string | null
          remaining_amount: number | null
          tenant_id: string | null
          total_applied: number | null
        }
        Relationships: [
          {
            foreignKeyName: "advance_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_vendor_evaluation"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "advance_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_wht_report"
            referencedColumns: ["vendor_account_id"]
          },
          {
            foreignKeyName: "advance_payments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_bank_possible_double_entries: {
        Row: {
          amount: number | null
          bank_account: string | null
          cash_bank_transaction_ids: string[] | null
          currency: string | null
          description: string | null
          reference: string | null
          settlement_ids: string[] | null
          statement_date: string | null
          statement_line_id: string | null
          tenant_id: string | null
          transfer_ids: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_statement_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_bank_reconciliation_variance: {
        Row: {
          bank_account: string | null
          cash_bank_transaction_id: string | null
          commission_transfer_id: string | null
          match_type: string | null
          matched_at: string | null
          reconciliation_id: string | null
          settlement_id: string | null
          source: string | null
          statement_amount: number | null
          statement_date: string | null
          statement_description: string | null
          tenant_id: string | null
          transaction_amount: number | null
          transaction_date: string | null
          transaction_description: string | null
          transaction_type: string | null
          variance: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_reconciliations_cash_bank_transaction_id_fkey"
            columns: ["cash_bank_transaction_id"]
            isOneToOne: true
            referencedRelation: "cash_bank_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_cash_bank_transaction_id_fkey"
            columns: ["cash_bank_transaction_id"]
            isOneToOne: true
            referencedRelation: "v_cash_bank_unmatched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_commission_transfer_id_fkey"
            columns: ["commission_transfer_id"]
            isOneToOne: false
            referencedRelation: "ins_commission_transfers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_settlement_id_fkey"
            columns: ["settlement_id"]
            isOneToOne: true
            referencedRelation: "fin_settlements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_reconciliations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_bank_statement_unmatched: {
        Row: {
          amount: number | null
          bank_account: string | null
          currency: string | null
          description: string | null
          id: string | null
          imported_at: string | null
          imported_by: string | null
          reference: string | null
          statement_date: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_statement_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_cash_bank_unmatched: {
        Row: {
          amount: number | null
          bank_account: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          id: string | null
          payment_method: string | null
          recorded_by: string | null
          reference_id: string | null
          reference_type: string | null
          tenant_id: string | null
          transaction_date: string | null
          transaction_type: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_bank_transactions_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_bank_transactions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_cost_transactions_inquiry: {
        Row: {
          amount: number | null
          cost_center_id: string | null
          currency: string | null
          reference_no: string | null
          source_id: string | null
          source_type: string | null
          tenant_id: string | null
          transaction_date: string | null
        }
        Relationships: []
      }
      v_durations: {
        Row: {
          currency: string | null
          days_outstanding: number | null
          invoice_date: string | null
          invoice_number: string | null
          outstanding_amount: number | null
          source_id: string | null
          source_type: string | null
          status: string | null
          tenant_id: string | null
        }
        Relationships: []
      }
      v_paye_nssf_remittance: {
        Row: {
          approved_at: string | null
          employee_count: number | null
          payroll_run_id: string | null
          period: string | null
          remittance_due_date: string | null
          status: string | null
          tenant_id: string | null
          total_gross: number | null
          total_net_pay: number | null
          total_nssf: number | null
          total_nssf_employee: number | null
          total_nssf_employer: number | null
          total_paye: number | null
        }
        Relationships: [
          {
            foreignKeyName: "hr_payroll_runs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_payment_plan: {
        Row: {
          currency: string | null
          due_date: string | null
          invoice_date: string | null
          invoice_number: string | null
          outstanding_amount: number | null
          source_id: string | null
          source_type: string | null
          tenant_id: string | null
        }
        Relationships: []
      }
      v_request_tracking: {
        Row: {
          closing_date: string | null
          company: string | null
          company_code: string | null
          cost_code: string | null
          currency: string | null
          delivered_at: string | null
          delivery_date: string | null
          initial_po_number: string | null
          mr_date: string | null
          mr_number: string | null
          mr_originator: string | null
          mr_title: string | null
          organization_id: string | null
          pending_authority: string | null
          place_of_use: string | null
          po_date: string | null
          po_number: string | null
          po_requester_id: string | null
          po_requester_name: string | null
          po_total: number | null
          purchase_order_id: string | null
          request_id: string | null
          requester_id: string | null
          site_name: string | null
          status: string | null
          subcontractor: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_generated_by_fkey"
            columns: ["po_requester_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      v_trial_balance: {
        Row: {
          account_code: string | null
          account_id: string | null
          account_name: string | null
          balance: number | null
          category_name: string | null
          currency: string | null
          tenant_id: string | null
          total_credit: number | null
          total_debit: number | null
        }
        Relationships: [
          {
            foreignKeyName: "gl_accounts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_vat_report: {
        Row: {
          amount_incl_vat: number | null
          currency: string | null
          invoice_date: string | null
          invoice_number: string | null
          organization_id: string | null
          source_id: string | null
          source_type: string | null
          tenant_id: string | null
          vat_amount: number | null
        }
        Relationships: []
      }
      v_vendor_evaluation: {
        Row: {
          account_code: string | null
          avg_days_to_deliver: number | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          delivered_pos: number | null
          fulfillment_accuracy_pct: number | null
          is_active: boolean | null
          on_time_delivery_pct: number | null
          over_delivery_pct: number | null
          tenant_id: string | null
          total_po_value: number | null
          total_pos: number | null
          under_delivery_pct: number | null
          vendor_account_id: string | null
          vendor_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      v_wht_report: {
        Row: {
          amount_incl_vat: number | null
          currency: string | null
          invoice_date: string | null
          invoice_number: string | null
          net_payable: number | null
          organization_id: string | null
          remittance_due_date: string | null
          source_id: string | null
          tenant_id: string | null
          vendor_account_code: string | null
          vendor_account_id: string | null
          vendor_name: string | null
          vendor_tax_id: string | null
          wht_amount: number | null
          wht_rate: number | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_invitation_atomic: { Args: { p_user_id: string }; Returns: Json }
      acct_assert_reviewed: {
        Args: { p_key: string; p_on?: string }
        Returns: string
      }
      acct_get_policy_version: { Args: { p_on?: string }; Returns: number }
      acct_get_setting: {
        Args: { p_key: string; p_on?: string }
        Returns: Json
      }
      acct_policy_approve: {
        Args: { p_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          description: string
          effective_from: string
          id: string
          name: string
          status: string
          tenant_id: string
          updated_at: string
          version: number
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "accounting_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      acct_policy_withdraw: {
        Args: { p_id: string; p_reason: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          description: string
          effective_from: string
          id: string
          name: string
          status: string
          tenant_id: string
          updated_at: string
          version: number
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "accounting_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      acct_setting_approve: {
        Args: { p_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          effective_from: string
          id: string
          rationale: string
          review_reference: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_name: string | null
          setting_key: string
          status: string
          tenant_id: string
          updated_at: string
          value: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "company_accounting_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      acct_setting_min_effective_date: {
        Args: { p_key: string }
        Returns: string
      }
      acct_setting_propose: {
        Args: {
          p_effective_from: string
          p_key: string
          p_rationale: string
          p_value: string
        }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          effective_from: string
          id: string
          rationale: string
          review_reference: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_name: string | null
          setting_key: string
          status: string
          tenant_id: string
          updated_at: string
          value: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "company_accounting_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      acct_setting_record_review: {
        Args: { p_id: string; p_reference: string; p_reviewer_name: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          effective_from: string
          id: string
          rationale: string
          review_reference: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_name: string | null
          setting_key: string
          status: string
          tenant_id: string
          updated_at: string
          value: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "company_accounting_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      acct_setting_withdraw: {
        Args: { p_id: string; p_reason: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          effective_from: string
          id: string
          rationale: string
          review_reference: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_name: string | null
          setting_key: string
          status: string
          tenant_id: string
          updated_at: string
          value: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "company_accounting_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      acct_settings_overview: { Args: never; Returns: Json }
      add_group_member: {
        Args: { p_group_id: string; p_user_id: string }
        Returns: undefined
      }
      add_support_team_member: {
        Args: { p_team_id: string; p_user_id: string }
        Returns: undefined
      }
      add_tenant_note: {
        Args: { p_body: string; p_tenant_id: string }
        Returns: {
          author_email: string | null
          author_id: string | null
          body: string
          created_at: string
          id: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "tenant_notes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      am_i_finance: { Args: never; Returns: boolean }
      apply_template: {
        Args: {
          p_mode?: string
          p_reason?: string
          p_template_key: string
          p_tenant_id: string
        }
        Returns: Json
      }
      apply_tenant_read_only_guard: { Args: never; Returns: number }
      apply_workflow_template: {
        Args: { p_reason: string; p_template_key: string; p_tenant_id: string }
        Returns: Json
      }
      approve_all_material_request_items: {
        Args: { p_batch_id: string }
        Returns: {
          code: string | null
          created_at: string | null
          description_en: string | null
          description_fr: string | null
          description_tr: string | null
          external_material_group_id: string | null
          id: string
          is_active: boolean
          material_group_id: string | null
          material_type_id: string | null
          name: string
          old_material_code: string | null
          tenant_id: string
          unit: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "material_catalog"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      approve_bank_adjustment: {
        Args: { p_adjustment_id: string }
        Returns: {
          amount: number
          approval_mode: string | null
          bank_account: string
          bank_statement_line_id: string
          counter_account_id: string
          created_at: string
          created_by: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          direction: string
          id: string
          journal_entry_id: string | null
          kind: string
          reason: string
          rejection_reason: string | null
          reversal_journal_entry_id: string | null
          reversal_reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          reverses_adjustment_id: string | null
          reworked_from: string | null
          self_approved: boolean
          statement_date: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "bank_adjustments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      approve_line_item_receipt: {
        Args: { p_receipt_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          id: string
          line_item_id: string
          note: string | null
          received_at: string
          received_by: string
          received_qty: number
          voucher_no: string | null
          warehouse_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "line_item_receipts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      approve_material_request_item: {
        Args: { p_item_id: string }
        Returns: {
          code: string | null
          created_at: string | null
          description_en: string | null
          description_fr: string | null
          description_tr: string | null
          external_material_group_id: string | null
          id: string
          is_active: boolean
          material_group_id: string | null
          material_type_id: string | null
          name: string
          old_material_code: string | null
          tenant_id: string
          unit: string | null
        }
        SetofOptions: {
          from: "*"
          to: "material_catalog"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      approve_payroll_run: {
        Args: { p_run_id: string }
        Returns: {
          amount_disbursed: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_user_id: string | null
          id: string
          impersonation_session_id: string | null
          period: string
          prepared_by: string
          rejected_at: string | null
          rejected_by: string | null
          rejection_reason: string | null
          status: string
          submitted_at: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hr_payroll_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      assert_tenant_access: {
        Args: { p_tenant_id: string }
        Returns: undefined
      }
      assign_asset: {
        Args: { p_asset_id: string; p_assigned_to: string; p_notes?: string }
        Returns: {
          asset_id: string
          assigned_at: string
          assigned_by: string | null
          assigned_to: string
          id: string
          notes: string | null
          returned_at: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "asset_assignments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      assign_receipt_access: {
        Args: { p_user_id: string }
        Returns: {
          assigned_by: string
          created_at: string
          id: string
          tenant_id: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "material_receipt_assignments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      assign_ticket: {
        Args: { p_assignee_id?: string; p_ticket_id: string }
        Returns: {
          approval_notes: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          assignee_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          department_id: string
          description: string
          id: string
          priority: string
          requester_id: string
          requires_approval: boolean
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "it_tickets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      auto_match_bank_statement: {
        Args: { p_bank_account: string; p_date_from: string; p_date_to: string }
        Returns: number
      }
      bank_adjustment_add_usual_account: {
        Args: { p_gl_account_id: string }
        Returns: undefined
      }
      bank_adjustment_can_self_approve: { Args: never; Returns: boolean }
      bank_adjustment_check_period: {
        Args: { p_date: string; p_tenant_id: string }
        Returns: undefined
      }
      bank_adjustment_history: {
        Args: { p_adjustment_id: string }
        Returns: {
          actor_id: string
          actor_name: string
          created_at: string
          event: string
          note: string
        }[]
      }
      bank_adjustment_list_usual_accounts: {
        Args: never
        Returns: {
          account_code: string
          account_name: string
          created_at: string
          gl_account_id: string
        }[]
      }
      bank_adjustment_remove_usual_account: {
        Args: { p_gl_account_id: string }
        Returns: undefined
      }
      bank_adjustment_unusual_account_usage: {
        Args: { p_days?: number }
        Returns: {
          adjustment_id: string
          amount: number
          approval_date: string
          approver_name: string
          bank_account: string
          counter_account_code: string
          counter_account_name: string
          created_by_name: string
          currency: string
          direction: string
          posting_journal_reference: string
          reason: string
          self_approved: boolean
          statement_date: string
        }[]
      }
      bank_adjustment_validate_counter: {
        Args: { p_counter_account_id: string; p_tenant_id: string }
        Returns: undefined
      }
      bd_pipeline_summary: { Args: never; Returns: Json }
      business_date: { Args: { p_ts: string }; Returns: string }
      business_today: { Args: never; Returns: string }
      calculate_statutory_deductions: {
        Args: { p_as_of_date?: string; p_gross: number }
        Returns: {
          nssf_employee: number
          nssf_employer: number
          paye_amount: number
        }[]
      }
      can_access_client_master: { Args: never; Returns: boolean }
      can_access_finance: { Args: never; Returns: boolean }
      can_access_insurance: { Args: never; Returns: boolean }
      can_act_on_stage: { Args: { check_stage_id: string }; Returns: boolean }
      can_decide_leave: { Args: never; Returns: boolean }
      can_manage_client_master: { Args: never; Returns: boolean }
      can_manage_insurance: { Args: never; Returns: boolean }
      can_manage_po_handoff: {
        Args: { p_purchase_order_id: string }
        Returns: boolean
      }
      can_view_payroll_approvals: { Args: never; Returns: boolean }
      cancel_request: {
        Args: { p_reason: string; p_request_id: string }
        Returns: {
          out_request_id: string
          out_status: string
        }[]
      }
      complete_purchase_order_manually: {
        Args: { p_purchase_order_id: string; p_reason: string }
        Returns: {
          amount: number
          completed_at: string | null
          currency: string
          delivered_at: string | null
          generated_at: string
          generated_by: string
          id: string
          initial_po_number: string | null
          payment_conditions: string | null
          pdf_generated_at: string | null
          pdf_storage_path: string | null
          po_number: string
          project_sap_no: string | null
          request_id: string
          shared_with_supplier: boolean
          terms_of_delivery: string | null
          vendor_account_id: string | null
          vendor_name: string
        }
        SetofOptions: {
          from: "*"
          to: "purchase_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      confirm_po_delivered: {
        Args: { p_purchase_order_id: string }
        Returns: {
          amount: number
          completed_at: string | null
          currency: string
          delivered_at: string | null
          generated_at: string
          generated_by: string
          id: string
          initial_po_number: string | null
          payment_conditions: string | null
          pdf_generated_at: string | null
          pdf_storage_path: string | null
          po_number: string
          project_sap_no: string | null
          request_id: string
          shared_with_supplier: boolean
          terms_of_delivery: string | null
          vendor_account_id: string | null
          vendor_name: string
        }
        SetofOptions: {
          from: "*"
          to: "purchase_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      count_open_items_at_workflow_stage: {
        Args: { p_stage_id: string }
        Returns: {
          open_invoices: number
          open_requests: number
        }[]
      }
      create_access_request: {
        Args: {
          p_access_level?: string
          p_justification?: string
          p_resource: string
        }
        Returns: {
          access_level: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          id: string
          justification: string | null
          requested_by: string
          resource: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "access_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_asset: {
        Args: {
          p_category?: string
          p_name: string
          p_notes?: string
          p_purchase_cost?: number
          p_purchase_date?: string
          p_serial_number?: string
          p_type: string
          p_vendor?: string
        }
        Returns: {
          asset_tag: string | null
          category: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          purchase_cost: number | null
          purchase_date: string | null
          serial_number: string | null
          status: string
          tenant_id: string
          type: string
          updated_at: string
          vendor: string | null
        }
        SetofOptions: {
          from: "*"
          to: "assets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_asset_request: {
        Args: {
          p_asset_type: string
          p_item_description: string
          p_justification?: string
        }
        Returns: {
          asset_type: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          fulfilled_asset_id: string | null
          fulfilled_assignment_id: string | null
          id: string
          item_description: string
          justification: string | null
          requested_by: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "asset_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_bank_adjustment: {
        Args: {
          p_counter_account_id: string
          p_reason: string
          p_reworked_from?: string
          p_statement_line_id: string
        }
        Returns: {
          amount: number
          approval_mode: string | null
          bank_account: string
          bank_statement_line_id: string
          counter_account_id: string
          created_at: string
          created_by: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          direction: string
          id: string
          journal_entry_id: string | null
          kind: string
          reason: string
          rejection_reason: string | null
          reversal_journal_entry_id: string | null
          reversal_reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          reverses_adjustment_id: string | null
          reworked_from: string | null
          self_approved: boolean
          statement_date: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "bank_adjustments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_faq: {
        Args: {
          p_answer: string
          p_category?: string
          p_is_published?: boolean
          p_question: string
          p_sort_order?: number
        }
        Returns: {
          answer: string
          category: string | null
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "faqs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_group: {
        Args: { p_description?: string; p_name: string }
        Returns: {
          created_at: string
          description: string | null
          id: string
          name: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "user_groups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_kb_article: {
        Args: {
          p_category?: string
          p_content: string
          p_is_published?: boolean
          p_title: string
        }
        Returns: {
          category: string | null
          content: string
          created_at: string
          created_by: string | null
          id: string
          is_published: boolean
          tenant_id: string
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "kb_articles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_license: {
        Args: {
          p_asset_id: string
          p_expiry_date?: string
          p_license_key?: string
          p_notes?: string
          p_seats_total?: number
          p_vendor?: string
        }
        Returns: {
          asset_id: string
          created_at: string
          expiry_date: string | null
          id: string
          license_key: string | null
          notes: string | null
          seats_total: number
          tenant_id: string
          updated_at: string
          vendor: string | null
        }
        SetofOptions: {
          from: "*"
          to: "licenses"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_payroll_run: {
        Args: { p_period: string }
        Returns: {
          amount_disbursed: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_user_id: string | null
          id: string
          impersonation_session_id: string | null
          period: string
          prepared_by: string
          rejected_at: string | null
          rejected_by: string | null
          rejection_reason: string | null
          status: string
          submitted_at: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hr_payroll_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_problem: {
        Args: {
          p_category?: string
          p_description?: string
          p_priority?: string
          p_title: string
        }
        Returns: {
          assigned_to: string | null
          category: string | null
          closed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          priority: string
          problem_number: string | null
          resolved_at: string | null
          root_cause: string | null
          status: string
          tenant_id: string
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "problems"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_support_team: {
        Args: { p_description?: string; p_name: string }
        Returns: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "support_teams"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_ticket_category: {
        Args: { p_code: string; p_name: string }
        Returns: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ticket_categories"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decide_access_request: {
        Args: { p_decision: string; p_notes?: string; p_request_id: string }
        Returns: {
          access_level: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          id: string
          justification: string | null
          requested_by: string
          resource: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "access_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decide_asset_request: {
        Args: { p_decision: string; p_notes?: string; p_request_id: string }
        Returns: {
          asset_type: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          fulfilled_asset_id: string | null
          fulfilled_assignment_id: string | null
          id: string
          item_description: string
          justification: string | null
          requested_by: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "asset_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decide_contract: {
        Args: { p_contract_id: string; p_decision: string; p_notes?: string }
        Returns: {
          contract_no: string
          created_at: string
          created_by: string | null
          currency: string
          end_date: string | null
          id: string
          party_name: string
          start_date: string | null
          status: string
          tenant_id: string
          title: string
          type_id: string | null
          updated_at: string
          value: number | null
        }
        SetofOptions: {
          from: "*"
          to: "law_contracts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decide_pmo_project: {
        Args: { p_decision: string; p_notes?: string; p_project_id: string }
        Returns: {
          budget: number | null
          category_id: string | null
          client_name: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          end_date: string | null
          id: string
          manager_id: string | null
          name: string
          project_no: string
          start_date: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "pmo_projects"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_empty_tenant: {
        Args: { p_confirm_name: string; p_reason?: string; p_tenant_id: string }
        Returns: undefined
      }
      delete_feature_flag: { Args: { p_key: string }; Returns: undefined }
      delete_industry_template: { Args: { p_key: string }; Returns: undefined }
      delete_platform_announcement: {
        Args: { p_id: string }
        Returns: undefined
      }
      dismiss_announcement: { Args: { p_id: string }; Returns: undefined }
      documents_register: {
        Args: {
          p_bucket: string
          p_byte_size: number
          p_content_hash: string
          p_doc_kind?: string
          p_entity_id: string
          p_entity_type: string
          p_file_name: string
          p_mime_type?: string
          p_path: string
          p_template_code?: string
          p_template_version?: number
        }
        Returns: {
          bucket: string
          byte_size: number
          content_hash: string
          created_at: string
          created_by: string | null
          doc_kind: string
          entity_id: string
          entity_type: string
          file_name: string
          id: string
          mime_type: string
          path: string
          template_code: string | null
          template_version: number | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      documents_via_rpc: { Args: never; Returns: boolean }
      edit_purchase_order: {
        Args: {
          p_amount: number
          p_currency?: string
          p_delivery_date?: string
          p_initial_po_number?: string
          p_payment_conditions?: string
          p_project_sap_no?: string
          p_purchase_order_id: string
          p_reason: string
          p_terms_of_delivery?: string
          p_vendor_name: string
        }
        Returns: {
          changes: Json
          edited_at: string
          edited_by: string
          id: string
          purchase_order_id: string
          reason: string
        }
        SetofOptions: {
          from: "*"
          to: "po_edits"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      effective_user_id: { Args: never; Returns: string }
      end_impersonation: { Args: never; Returns: undefined }
      feature_enabled: { Args: { p_key: string }; Returns: boolean }
      fin_account_ledger: {
        Args: { p_as_of?: string }
        Returns: {
          account_id: string
          base_credit: number
          base_debit: number
          credit: number
          currency: string
          debit: number
          fx_rate: number
          reference_no: string
          source_id: string
          source_type: string
          tenant_id: string
          transaction_date: string
        }[]
      }
      fin_audit_approvals: {
        Args: { p_journal_entry_id: string }
        Returns: {
          acted_at: string
          acted_by: string
          approver_id: string
          approver_name: string
          comment: string
          decision: string
          module: string
          on_behalf_of: string
        }[]
      }
      fin_audit_gaps: {
        Args: { p_tenant_id?: string }
        Returns: {
          description: string
          entry_date: string
          gap: string
          journal_entry_id: string
          source_type: string
        }[]
      }
      fin_audit_link_initiator: {
        Args: {
          p_initiator_id: string
          p_journal_entry_id: string
          p_note?: string
        }
        Returns: undefined
      }
      fin_audit_record: {
        Args: {
          p_journal_entry_id: string
          p_note?: string
          p_related_journal_entry_id?: string
          p_role: string
          p_tenant_id: string
        }
        Returns: undefined
      }
      fin_audit_reversal_of: {
        Args: {
          p_source_id: string
          p_source_type: string
          p_tenant_id: string
        }
        Returns: string
      }
      fin_audit_trail: {
        Args: { p_entity_id: string; p_entity_type: string }
        Returns: {
          actor_id: string
          actor_name: string
          amount: number
          currency: string
          detail: string
          document_id: string
          document_name: string
          happened_at: string
          hop: number
          journal_id: string
          stage: string
          status: string
          summary: string
        }[]
      }
      fin_bank_confirm_match: {
        Args: {
          p_candidate_id: string
          p_source: string
          p_statement_line_id: string
        }
        Returns: {
          bank_adjustment_id: string | null
          bank_statement_line_id: string
          cash_bank_transaction_id: string | null
          commission_transfer_id: string | null
          id: string
          match_type: string
          matched_at: string
          matched_by: string | null
          settlement_id: string | null
          tenant_id: string
          transfer_side: string | null
          variance: number
        }
        SetofOptions: {
          from: "*"
          to: "bank_reconciliations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_bank_line_candidates: {
        Args: { p_line_id: string; p_tenant_id: string }
        Returns: {
          candidate_id: string
          source: string
        }[]
      }
      fin_bank_reconciliation_position: {
        Args: { p_as_of?: string; p_bank_account_id: string }
        Returns: {
          amount: number
          component: string
          label: string
          line_order: number
        }[]
      }
      fin_bank_reconciliation_review: {
        Args: { p_as_of: string; p_bank_account_id: string }
        Returns: {
          metric: string
          value: number
        }[]
      }
      fin_bank_review_gaps: {
        Args: { p_older_than_days?: number; p_tenant_id?: string }
        Returns: {
          auto_matched: number
          bank_account: string
          oldest_unreviewed: string
        }[]
      }
      fin_bank_suggested_matches: {
        Args: {
          p_bank_account: string
          p_date_from?: string
          p_date_to?: string
        }
        Returns: {
          candidate_amount: number
          candidate_date: string
          candidate_id: string
          candidate_ref: string
          currency: string
          day_gap: number
          line_amount: number
          needs_third_user: boolean
          reference: string
          source: string
          statement_date: string
          statement_line_id: string
          suggestion_rank: number
        }[]
      }
      fin_close_accounting_period: {
        Args: { p_note?: string; p_period_id: string }
        Returns: {
          closed_at: string | null
          closed_by: string | null
          created_at: string
          id: string
          period_end: string
          period_start: string
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "accounting_periods"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_create_manual_journal: {
        Args: {
          p_entry_date: string
          p_lines: Json
          p_purpose: string
          p_reference: string
        }
        Returns: {
          approval_round: number
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          journal_no: string | null
          posted_at: string | null
          purpose: string
          reference: string
          rejection_reason: string | null
          requested_at: string
          requested_by: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          tenant_id: string
          total_credit: number
          total_debit: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_manual_journals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_create_open_item: {
        Args: {
          p_amount: number
          p_control_role: string
          p_description?: string
          p_document_date: string
          p_document_no: string
          p_due_date: string
          p_party_account_id: string
          p_source_id: string
          p_source_type: string
          p_tenant_id: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          document_date: string
          document_no: string
          due_date: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          party_account_id: string
          side: string
          source_id: string | null
          source_type: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_open_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_create_open_item_fx: {
        Args: {
          p_amount: number
          p_control_role: string
          p_currency: string
          p_description: string
          p_document_date: string
          p_document_no: string
          p_due_date: string
          p_journal_entry_id: string
          p_party_account_id: string
          p_source_id: string
          p_source_type: string
          p_tenant_id: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          document_date: string
          document_no: string
          due_date: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          party_account_id: string
          side: string
          source_id: string | null
          source_type: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_open_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_decide_manual_journal: {
        Args: { p_decision: string; p_journal_id: string; p_note: string }
        Returns: {
          approval_round: number
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          journal_no: string | null
          posted_at: string | null
          purpose: string
          reference: string
          rejection_reason: string | null
          requested_at: string
          requested_by: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          tenant_id: string
          total_credit: number
          total_debit: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_manual_journals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_delete_accounting_period: {
        Args: { p_period_id: string; p_reason: string }
        Returns: undefined
      }
      fin_ledger_currency: { Args: { p_tenant_id: string }; Returns: string }
      fin_manual_journal_chain_state_for_me: {
        Args: { p_journal_id: string }
        Returns: {
          approved_levels: number
          complete: boolean
          gap_levels: number
          next_level: number
          next_role: string
          next_stage_id: string
          required_level: number
        }[]
      }
      fin_manual_journal_check_control_lines: {
        Args: { p_journal_id: string }
        Returns: undefined
      }
      fin_manual_journals_awaiting_me: {
        Args: never
        Returns: {
          already_signed: boolean
          amount: number
          approved_levels: number
          currency: string
          entry_date: string
          journal_id: string
          journal_no: string
          next_level: number
          next_role: string
          purpose: string
          required_level: number
        }[]
      }
      fin_open_item_consumed: {
        Args: { p_open_item_id: string }
        Returns: number
      }
      fin_period_events: {
        Args: { p_period_id: string }
        Returns: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          id: string
          new_status: string | null
          note: string | null
          period_end: string | null
          period_id: string | null
          period_start: string | null
          previous_status: string | null
          tenant_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "accounting_period_events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      fin_raise_credit_note: {
        Args: {
          p_amount: number
          p_applications: Json
          p_control_role: string
          p_credit_date: string
          p_offset_gl_account_id: string
          p_party_account_id: string
          p_reason: string
          p_reference?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          credit_date: string
          credit_note_no: string
          currency: string
          fx_rate: number
          id: string
          journal_entry_id: string | null
          offset_gl_account_id: string
          party_account_id: string
          realised_result: number
          reason: string
          reference: string | null
          side: string
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_credit_notes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_record_settlement: {
        Args: {
          p_allocations: Json
          p_amount: number
          p_bank_account_id: string
          p_direction: string
          p_notes?: string
          p_party_account_id: string
          p_reference?: string
          p_settlement_date: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          bank_account_id: string
          base_amount: number | null
          created_at: string
          created_by: string | null
          currency: string
          direction: string
          funding_transaction_id: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          party_account_id: string
          realised_result: number
          reference: string | null
          settlement_date: string
          settlement_no: string
          status: string
          subledger_only: boolean
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_settlements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_reopen_accounting_period: {
        Args: { p_period_id: string; p_reason: string }
        Returns: {
          closed_at: string | null
          closed_by: string | null
          created_at: string
          id: string
          period_end: string
          period_start: string
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "accounting_periods"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_reopen_manual_journal: {
        Args: { p_journal_id: string; p_reason: string }
        Returns: {
          approval_round: number
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          journal_no: string | null
          posted_at: string | null
          purpose: string
          reference: string
          rejection_reason: string | null
          requested_at: string
          requested_by: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          tenant_id: string
          total_credit: number
          total_debit: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_manual_journals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_revalue_fx: {
        Args: { p_as_of: string }
        Returns: {
          accounting_policy_version: number
          as_of: string
          detail: Json
          id: string
          journal_entry_id: string | null
          posted_at: string
          posted_by: string | null
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fx_revaluation_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_submit_manual_journal: {
        Args: { p_journal_id: string }
        Returns: {
          approval_round: number
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          journal_no: string | null
          posted_at: string | null
          purpose: string
          reference: string
          rejection_reason: string | null
          requested_at: string
          requested_by: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          tenant_id: string
          total_credit: number
          total_debit: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_manual_journals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_trace: {
        Args: { p_entity_id: string; p_entity_type: string }
        Returns: {
          actor: string
          amount: number
          currency: string
          detail: string
          entity_id: string
          entity_table: string
          happened_at: string
          hop: number
          hop_kind: string
          journal_date: string
          journal_id: string
          journal_status: string
          reference: string
          status: string
        }[]
      }
      fin_trace_gaps: {
        Args: { p_tenant_id?: string }
        Returns: {
          entity_id: string
          entity_type: string
          gap: string
          reference: string
        }[]
      }
      fin_trial_balance: {
        Args: { p_as_of?: string }
        Returns: {
          account_code: string
          account_id: string
          account_name: string
          balance: number
          category_name: string
          currency: string
          tenant_id: string
          total_credit: number
          total_debit: number
        }[]
      }
      fin_update_manual_journal: {
        Args: {
          p_entry_date: string
          p_expected_updated_at: string
          p_journal_id: string
          p_lines: Json
          p_purpose: string
          p_reason: string
          p_reference: string
        }
        Returns: {
          approval_round: number
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          journal_no: string | null
          posted_at: string | null
          purpose: string
          reference: string
          rejection_reason: string | null
          requested_at: string
          requested_by: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          tenant_id: string
          total_credit: number
          total_debit: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_manual_journals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_void_credit_note: {
        Args: {
          p_credit_note_id: string
          p_reason: string
          p_void_date?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          credit_date: string
          credit_note_no: string
          currency: string
          fx_rate: number
          id: string
          journal_entry_id: string | null
          offset_gl_account_id: string
          party_account_id: string
          realised_result: number
          reason: string
          reference: string | null
          side: string
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_credit_notes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_void_fx_revaluation: {
        Args: { p_reason: string; p_run_id: string }
        Returns: {
          accounting_policy_version: number
          as_of: string
          detail: Json
          id: string
          journal_entry_id: string | null
          posted_at: string
          posted_by: string | null
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fx_revaluation_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_void_settlement: {
        Args: {
          p_reason: string
          p_settlement_id: string
          p_void_date?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          bank_account_id: string
          base_amount: number | null
          created_at: string
          created_by: string | null
          currency: string
          direction: string
          funding_transaction_id: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          party_account_id: string
          realised_result: number
          reference: string | null
          settlement_date: string
          settlement_no: string
          status: string
          subledger_only: boolean
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_settlements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fin_withdraw_manual_journal: {
        Args: { p_journal_id: string; p_reason: string }
        Returns: {
          approval_round: number
          created_at: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          journal_no: string | null
          posted_at: string | null
          purpose: string
          reference: string
          rejection_reason: string | null
          requested_at: string
          requested_by: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          tenant_id: string
          total_credit: number
          total_debit: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_manual_journals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fulfill_asset_request: {
        Args: { p_asset_id: string; p_notes?: string; p_request_id: string }
        Returns: {
          asset_type: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          fulfilled_asset_id: string | null
          fulfilled_assignment_id: string | null
          id: string
          item_description: string
          justification: string | null
          requested_by: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "asset_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fx_get_rate: {
        Args: { p_currency: string; p_on?: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          currency: string
          entered_by: string | null
          id: string
          rate: number
          rate_date: string
          source: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fx_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fx_rate_approve: {
        Args: { p_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          currency: string
          entered_by: string | null
          id: string
          rate: number
          rate_date: string
          source: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fx_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fx_rate_withdraw: {
        Args: { p_id: string; p_reason: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          currency: string
          entered_by: string | null
          id: string
          rate: number
          rate_date: string
          source: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fx_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      generate_payroll_items: {
        Args: { p_run_id: string }
        Returns: {
          allowances: number
          basic_salary: number
          deductions: number
          employee_id: string
          id: string
          net_pay: number | null
          note: string | null
          nssf_employee: number
          nssf_employer: number
          paye_amount: number
          payroll_run_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "hr_payroll_items"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_access_requests: {
        Args: { p_status?: string }
        Returns: {
          access_level: string
          created_at: string
          decided_at: string
          decided_by: string
          decision_notes: string
          id: string
          justification: string
          requested_by: string
          requester_name: string
          resource: string
          status: string
        }[]
      }
      get_active_announcements: {
        Args: never
        Returns: {
          body: string
          dismissible: boolean
          ends_at: string
          id: string
          is_global: boolean
          link_label: string
          link_url: string
          severity: string
          starts_at: string
          title: string
        }[]
      }
      get_active_impersonation: {
        Args: never
        Returns: {
          expires_at: string
          impersonated_user_email: string
          impersonated_user_id: string
          impersonated_user_name: string
          reason: string
          started_at: string
          tenant_id: string
          tenant_name: string
        }[]
      }
      get_all_tickets: {
        Args: never
        Returns: {
          approval_notes: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          assignee_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          department_id: string
          description: string
          id: string
          priority: string
          requester_id: string
          requires_approval: boolean
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "it_tickets"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_asset_assignments: {
        Args: { p_active_only?: boolean }
        Returns: {
          asset_id: string
          asset_name: string
          asset_tag: string
          asset_type: string
          assigned_at: string
          assigned_by: string
          assigned_to: string
          assigned_to_name: string
          id: string
          notes: string
          returned_at: string
        }[]
      }
      get_asset_requests: {
        Args: { p_status?: string }
        Returns: {
          asset_type: string
          created_at: string
          decided_at: string
          decided_by: string
          decision_notes: string
          fulfilled_asset_id: string
          fulfilled_asset_tag: string
          id: string
          item_description: string
          justification: string
          requested_by: string
          requester_name: string
          status: string
        }[]
      }
      get_assets: {
        Args: { p_type?: string }
        Returns: {
          asset_tag: string | null
          category: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          purchase_cost: number | null
          purchase_date: string | null
          serial_number: string | null
          status: string
          tenant_id: string
          type: string
          updated_at: string
          vendor: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "assets"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_companies_overview: {
        Args: never
        Returns: {
          contact_email: string
          created_at: string
          last_activity_at: string
          member_count: number
          module_count: number
          name: string
          onboarding_next_step: string
          onboarding_stage: string
          onboarding_stalled: boolean
          pending_request_count: number
          plan: string
          read_only: boolean
          request_count_30d: number
          seat_limit: number
          status: string
          subscription_status: string
          tenant_id: string
          trial_ends_at: string
        }[]
      }
      get_company_analytics: { Args: { p_tenant_id: string }; Returns: Json }
      get_faqs: {
        Args: { p_category?: string }
        Returns: {
          answer: string
          category: string | null
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          tenant_id: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "faqs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_group_members: {
        Args: { p_group_id: string }
        Returns: {
          added_at: string
          email: string
          name: string
          user_id: string
        }[]
      }
      get_groups: {
        Args: never
        Returns: {
          created_at: string
          description: string
          id: string
          member_count: number
          name: string
        }[]
      }
      get_kb_articles: {
        Args: { p_category?: string }
        Returns: {
          category: string | null
          content: string
          created_at: string
          created_by: string | null
          id: string
          is_published: boolean
          tenant_id: string
          title: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "kb_articles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_licenses: {
        Args: never
        Returns: {
          asset_id: string
          asset_name: string
          asset_tag: string
          expiry_date: string
          id: string
          license_key: string
          notes: string
          seats_total: number
          seats_used: number
          vendor: string
        }[]
      }
      get_my_access_requests: {
        Args: never
        Returns: {
          access_level: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_notes: string | null
          id: string
          justification: string | null
          requested_by: string
          resource: string
          status: string
          tenant_id: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "access_requests"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_my_approval_queue: {
        Args: never
        Returns: {
          acting_on_behalf_of: Json
          cost_center: Json
          cost_center_id: string
          created_at: string
          current_stage: Json
          current_stage_id: string
          department: Json
          department_id: string
          id: string
          item_description: string
          offers: Json
          purchase_order: Json
          quantity: number
          requester: Json
          requester_id: string
          selected_offer: Json
          status: string
          tenant_id: string
        }[]
      }
      get_my_asset_requests: {
        Args: never
        Returns: {
          asset_type: string
          created_at: string
          decided_at: string
          decision_notes: string
          fulfilled_asset_id: string
          fulfilled_asset_tag: string
          id: string
          item_description: string
          justification: string
          status: string
        }[]
      }
      get_my_feature_flags: {
        Args: never
        Returns: {
          enabled: boolean
          key: string
        }[]
      }
      get_my_invoice_approval_queue: {
        Args: never
        Returns: {
          acting_on_behalf_of: Json
          amount: number
          cost_center_id: string
          created_at: string
          current_stage: Json
          current_stage_id: string
          department: Json
          department_id: string
          description: string
          id: string
          requester: Json
          requester_id: string
          status: string
          tenant_id: string
          vendor_name: string
        }[]
      }
      get_my_procurement_orders: {
        Args: never
        Returns: {
          amount: number
          completed_at: string
          delivered_at: string
          id: string
          item_description: string
          po_number: string
          request_id: string
          request_status: string
          shared_with_supplier: boolean
          vendor_name: string
        }[]
      }
      get_my_purchase_orders: {
        Args: never
        Returns: {
          amount: number
          completed_at: string
          cost_center: Json
          currency: string
          delivered_at: string
          delivery_date: string
          department: Json
          edit_count: number
          generated_at: string
          generated_by: Json
          id: string
          initial_po_number: string
          last_edited_at: string
          last_edited_by: Json
          mr_number: string
          organization: Json
          payment_conditions: string
          po_number: string
          project_sap_no: string
          request: Json
          request_id: string
          requester: Json
          shared_with_supplier: boolean
          terms_of_delivery: string
          vendor_name: string
        }[]
      }
      get_my_tenant_access: { Args: never; Returns: Json }
      get_my_tenant_id: { Args: never; Returns: string }
      get_my_tenant_status: { Args: never; Returns: string }
      get_my_tickets: {
        Args: never
        Returns: {
          approval_notes: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          assignee_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          department_id: string
          description: string
          id: string
          priority: string
          requester_id: string
          requires_approval: boolean
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "it_tickets"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_offer_detail: { Args: { p_request_id: string }; Returns: Json }
      get_pending_material_request_batches: {
        Args: never
        Returns: {
          batch_id: string
          pending_item_count: number
          requested_at: string
          requester_id: string
          requester_name: string
        }[]
      }
      get_pending_ticket_approvals: {
        Args: never
        Returns: {
          approval_notes: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          assignee_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          department_id: string
          description: string
          id: string
          priority: string
          requester_id: string
          requires_approval: boolean
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "it_tickets"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_platform_admin_session: {
        Args: never
        Returns: {
          can_act: boolean
          has_mfa_factor: boolean
          is_platform_admin: boolean
          session_is_mfa: boolean
        }[]
      }
      get_platform_branding: {
        Args: never
        Returns: {
          logo_url: string
          platform_name: string
          primary_color: string
          support_email: string
          tagline: string
        }[]
      }
      get_platform_dashboard_stats: { Args: never; Returns: Json }
      get_platform_health: { Args: never; Returns: Json }
      get_po_detail: {
        Args: { p_purchase_order_id: string }
        Returns: {
          completed_at: string
          currency: string
          delivered_at: string
          delivery_date: string
          generated_at: string
          generated_by_name: string
          initial_po_number: string
          mr_date: string
          mr_number: string
          mr_title: string
          offer_quantity: number
          offer_quotation_amount: number
          offer_submitted_at: string
          offer_submitted_by_name: string
          payment_conditions: string
          po_amount: number
          po_number: string
          project_sap_no: string
          purchase_order_id: string
          request_id: string
          requester_name: string
          shared_with_supplier: boolean
          terms_of_delivery: string
          vendor_name: string
        }[]
      }
      get_po_edit_history: {
        Args: { po_id: string }
        Returns: {
          changes: Json
          edited_at: string
          editor: Json
          id: string
          reason: string
        }[]
      }
      get_po_pdf_data: {
        Args: { p_purchase_order_id: string }
        Returns: {
          approvals: Json
          company: string
          currency: string
          delivery_date: string
          initial_po_number: string
          line_items: Json
          mr_number: string
          mr_title: string
          organization_name: string
          payment_conditions: string
          po_date: string
          po_number: string
          po_total: number
          primary_cost_code: string
          project_sap_no: string
          purchase_order_id: string
          purchaser_name: string
          requester_name: string
          terms_of_delivery: string
        }[]
      }
      get_posting_account: {
        Args: { p_role: string; p_tenant_id: string }
        Returns: string
      }
      get_priority_levels: {
        Args: never
        Returns: {
          code: string
          color: string
          id: string
          label: string
          sort_order: number
          tenant_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "priority_levels"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_problem_tickets: {
        Args: { p_problem_id: string }
        Returns: {
          approval_notes: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          assignee_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          department_id: string
          description: string
          id: string
          priority: string
          requester_id: string
          requires_approval: boolean
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "it_tickets"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_problems: {
        Args: never
        Returns: {
          assigned_to: string | null
          category: string | null
          closed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          priority: string
          problem_number: string | null
          resolved_at: string | null
          root_cause: string | null
          status: string
          tenant_id: string
          title: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "problems"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_procurement_info: {
        Args: {
          p_company?: string
          p_initial_po_number?: string
          p_mr_number?: string
          p_organization_id?: string
          p_po_number?: string
          p_po_status?: string
          p_purchaser?: string
        }
        Returns: {
          company: string
          completed_at: string
          currency: string
          delivered_at: string
          delivery_date: string
          initial_po_number: string
          mr_created_at: string
          mr_number: string
          mr_originator_name: string
          mr_title: string
          pdf_generated_at: string
          pdf_storage_path: string
          po_date: string
          po_number: string
          po_status: string
          po_total: number
          purchase_order_id: string
          request_id: string
          requester_name: string
          shared_with_supplier: boolean
        }[]
      }
      get_request_tracking: {
        Args: {
          p_closing_date_from?: string
          p_closing_date_to?: string
          p_company?: string
          p_cost_code?: string
          p_delivery_date_from?: string
          p_delivery_date_to?: string
          p_description?: string
          p_market_offer_date_from?: string
          p_market_offer_date_to?: string
          p_mr_date_from?: string
          p_mr_date_to?: string
          p_mr_number?: string
          p_mr_originator?: string
          p_organization_id?: string
          p_pending_authority?: string
          p_place_of_use?: string
          p_po_date_from?: string
          p_po_date_to?: string
          p_po_number?: string
          p_status?: string
          p_subcontractor?: string
        }
        Returns: {
          closing_date: string
          company: string
          cost_code: string
          currency: string
          delivery_date: string
          initial_po_number: string
          lifecycle_status: string
          market_offer_date: string
          mr_created_at: string
          mr_date: string
          mr_number: string
          mr_title: string
          order_placer_name: string
          pending_authority: string
          place_of_use: string
          po_date: string
          po_number: string
          po_total: number
          purchase_order_id: string
          request_id: string
          requester_name: string
          status: string
          subcontractor: string
        }[]
      }
      get_security_settings: {
        Args: never
        Returns: {
          require_mfa: boolean
          session_timeout_minutes: number
        }[]
      }
      get_sla_policies: {
        Args: never
        Returns: {
          description: string | null
          id: string
          priority: string
          target_hours: number
          tenant_id: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "sla_policies"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_support_team_members: {
        Args: { p_team_id: string }
        Returns: {
          added_at: string
          email: string
          name: string
          user_id: string
        }[]
      }
      get_support_teams: {
        Args: never
        Returns: {
          created_at: string
          description: string
          id: string
          is_active: boolean
          member_count: number
          name: string
        }[]
      }
      get_tenant_feature_flags: {
        Args: { p_tenant_id: string }
        Returns: {
          default_enabled: boolean
          description: string
          effective: boolean
          key: string
          note: string
          override: boolean
          updated_at: string
        }[]
      }
      get_tenant_modules: { Args: { p_tenant_id: string }; Returns: string[] }
      get_tenant_onboarding_status: {
        Args: never
        Returns: {
          admin_invited_at: string
          admin_joined_at: string
          contact_email: string
          created_at: string
          days_in_stage: number
          first_activity_at: string
          is_internal: boolean
          last_activity_at: string
          member_count: number
          modules_enabled_at: string
          name: string
          next_step: string
          plan: string
          stage: number
          stage_key: string
          stage_reached_at: string
          stalled: boolean
          status: string
          subscription_status: string
          team_invited_at: string
          tenant_id: string
          trial_ends_at: string
        }[]
      }
      get_tenant_profile: { Args: { p_tenant_id: string }; Returns: Json }
      get_tenant_team_members: {
        Args: never
        Returns: {
          email: string
          finance_role: string
          is_company_admin: boolean
          modules: Json
          name: string
          role_title: string
          user_id: string
        }[]
      }
      get_tenant_workflow_stages: {
        Args: { p_tenant_id: string }
        Returns: Json
      }
      get_ticket_categories: {
        Args: never
        Returns: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "ticket_categories"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_vendor_evaluation: {
        Args: never
        Returns: {
          account_code: string
          avg_days_to_deliver: number
          contact_email: string
          contact_name: string
          contact_phone: string
          delivered_pos: number
          fulfillment_accuracy_pct: number
          is_active: boolean
          on_time_delivery_pct: number
          over_delivery_pct: number
          total_po_value: number
          total_pos: number
          under_delivery_pct: number
          vendor_account_id: string
          vendor_name: string
        }[]
      }
      grant_delegation: {
        Args: {
          p_delegate_user_id: string
          p_ends_at?: string
          p_starts_at?: string
          p_workflow_stage_id?: string
        }
        Returns: {
          created_at: string
          delegate_user_id: string
          delegator_user_id: string
          ends_at: string
          id: string
          starts_at: string
          status: string
          tenant_id: string
          workflow_stage_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "approval_delegations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      grant_hr_team_member: {
        Args: { p_role?: string; p_user_id: string }
        Returns: {
          created_at: string
          id: string
          role: string
          tenant_id: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hr_team_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      grant_payroll_approver: {
        Args: { p_user_id: string }
        Returns: {
          created_at: string
          id: string
          is_active: boolean
          role: string
          tenant_id: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "payroll_approvers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      has_module_role: {
        Args: { p_module: string; p_roles: string[] }
        Returns: boolean
      }
      has_po_access: { Args: never; Returns: boolean }
      has_receipt_access: { Args: never; Returns: boolean }
      health_check: { Args: never; Returns: Json }
      impersonated_user_id: { Args: never; Returns: string }
      import_bank_statement_batch: {
        Args: {
          p_bank_account: string
          p_lines: Json
          p_skip_duplicates?: boolean
        }
        Returns: Json
      }
      import_bank_statement_lines: {
        Args: { p_bank_account: string; p_lines: Json }
        Returns: {
          amount: number
          bank_account: string
          currency: string
          description: string | null
          id: string
          import_batch_id: string | null
          imported_at: string
          imported_by: string | null
          reference: string | null
          statement_date: string
          tenant_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "bank_statement_lines"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ins_acknowledge_statutory_charges: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      ins_agent_commission_accrual_preview: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      ins_agent_commission_accrue: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      ins_agent_commission_accrue_manual: {
        Args: { p_policy_id: string; p_reason?: string }
        Returns: Json
      }
      ins_agent_commission_approve_payment: {
        Args: { p_payment_id: string }
        Returns: Json
      }
      ins_agent_commission_backfill: { Args: never; Returns: Json }
      ins_agent_commission_blocked_reason: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      ins_agent_commission_calculate: {
        Args: { p_intermediary_id: string; p_policy_id: string }
        Returns: Json
      }
      ins_agent_commission_cancel_payment: {
        Args: { p_payment_id: string; p_reason: string }
        Returns: Json
      }
      ins_agent_commission_mark_eligible: {
        Args: { p_policy_id?: string }
        Returns: Json
      }
      ins_agent_commission_pay: {
        Args: {
          p_accrual_id: string
          p_bank_account_id: string
          p_note?: string
          p_paid_on: string
        }
        Returns: Json
      }
      ins_agent_commission_prepare_payment: {
        Args: {
          p_accrual_id: string
          p_bank_account_id: string
          p_note?: string
          p_paid_on: string
        }
        Returns: Json
      }
      ins_agent_commission_reject_payment: {
        Args: { p_payment_id: string; p_reason: string }
        Returns: Json
      }
      ins_agent_commission_release_payment: {
        Args: { p_note?: string; p_payment_id: string }
        Returns: Json
      }
      ins_agent_commission_reverse: {
        Args: { p_accrual_id: string; p_reason: string }
        Returns: Json
      }
      ins_agent_commission_statement: {
        Args: { p_from?: string; p_intermediary_id: string; p_to?: string }
        Returns: Json
      }
      ins_agent_payment_position: { Args: never; Returns: Json }
      ins_agent_wht_for: { Args: { p_on: string }; Returns: Json }
      ins_apply_client_advance: {
        Args: {
          p_advance_id: string
          p_amount: number
          p_notes?: string
          p_policy_id: string
        }
        Returns: {
          amount: number
          applied_amount: number
          applied_at: string | null
          applied_policy_id: string | null
          client_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          journal_entry_id: string | null
          notes: string | null
          open_item_id: string
          receipt_settlement_id: string
          received_on: string
          reference: string | null
          refund_journal_id: string | null
          refunded_amount: number
          refunded_at: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_client_advances"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_apply_statutory_charges: {
        Args: {
          p_add_missing_params?: boolean
          p_params?: Json
          p_policy_id: string
        }
        Returns: Json
      }
      ins_approve_endorsement_cancellation: {
        Args: { p_endorsement_id: string; p_review_note: string }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_journal_id: string | null
          cancellation_no: string | null
          cancellation_note: string | null
          cancellation_operation_txid: number | null
          cancelled_at: string | null
          cancelled_by: string | null
          changes: Json
          checked_at: string | null
          checked_by: string | null
          commission_entry_ids: Json
          credit_note_ids: Json
          effective_date: string
          endorsement_no: string | null
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          premium_item_id: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          request_key: string
          review_note: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_endorsements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_approve_insurer_commission_terms: {
        Args: { p_id: string }
        Returns: {
          agreed_ref: string
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          id: string
          insurer_id: string
          mode: string
          proposed_at: string
          proposed_by: string
          rationale: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_commission_terms"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_approve_insurer_product_rate: {
        Args: { p_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          id: string
          insurer_id: string
          product_line_id: string
          rate: number
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_product_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_approve_intermediary_term: {
        Args: { p_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          basis: string
          created_at: string
          currency: string | null
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          fixed_amount: number | null
          id: string
          intermediary_id: string
          product_line_id: string | null
          rate_pct: number | null
          source_ref: string | null
          status: string
          tenant_id: string
          tier_from_amount: number | null
          tier_to_amount: number | null
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_intermediary_terms"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_attach_certificate: {
        Args: { p_policy_id: string; p_serial_no: string }
        Returns: undefined
      }
      ins_bind_policy: {
        Args: { p_policy_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_branch_name: { Args: { p_org_id: string }; Returns: string }
      ins_branch_options: {
        Args: { p_include_inactive?: boolean }
        Returns: {
          id: string
          is_active: boolean
          site_name: string
        }[]
      }
      ins_broker_fee_tax_rows: {
        Args: { p_date_from?: string; p_date_to?: string }
        Returns: {
          charge_id: string | null
          currency: string | null
          description: string | null
          fee_amount: number | null
          invoice_date: string | null
          invoice_line_total: number | null
          journal_entry_id: string | null
          policy_id: string | null
          policy_no: string | null
          tenant_id: string | null
          vat_amount: number | null
          vat_mode: string | null
          vat_rate_pct: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "ins_broker_fee_tax_report"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ins_cancellation_cash_context: {
        Args: {
          p_bank_account_id?: string
          p_offset?: number
          p_policy_id: string
        }
        Returns: Json
      }
      ins_cancellation_dates: {
        Args: { p_cancellation_id: string }
        Returns: {
          effective_date: string
          effective_is_backdated: boolean
          evidence_held: boolean
          request_date: string
          settlement_date: string
        }[]
      }
      ins_cancellation_effective_evidence_check: {
        Args: { p_cancellation_id: string }
        Returns: undefined
      }
      ins_cancellation_settlement_date: {
        Args: { p_cancellation_id: string }
        Returns: string
      }
      ins_charge_allocation_replay: {
        Args: { p_policy_id: string }
        Returns: {
          amount: number
          charge_id: string
          insurer_id: string
          insurer_share_id: string
        }[]
      }
      ins_charge_formula_valid: { Args: { p_formula: Json }; Returns: boolean }
      ins_claim_apply_payment_totals: {
        Args: { p_claim_id: string; p_note: string }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_claim_beneficiary_payable: {
        Args: { p_claim_id: string }
        Returns: {
          currency: string
          held: number
          payable: number
          total: number
        }[]
      }
      ins_claim_beneficiary_percentage_total: {
        Args: { p_claim_id: string }
        Returns: number
      }
      ins_claim_contra_account: {
        Args: { p_tenant_id: string }
        Returns: string
      }
      ins_claim_stage: { Args: { p_claim_id: string }; Returns: string }
      ins_clear_renewal_outcome: {
        Args: { p_policy_id: string }
        Returns: undefined
      }
      ins_client_advance_statement: {
        Args: { p_client_id: string }
        Returns: {
          advance_id: string
          amount: number
          applied: number
          applied_to_policy: string
          available: number
          document_no: string
          received_on: string
          reference: string
          refunded: number
          status: string
        }[]
      }
      ins_client_money_check: {
        Args: { p_currency?: string }
        Returns: {
          blocked: boolean
          currency: string
          free_money: number
          incident_id: string
        }[]
      }
      ins_client_money_position: {
        Args: { p_as_of?: string }
        Returns: {
          claim_payable: number
          client_money: number
          client_refunds: number
          currency: string
          free_money: number
          insurer_payable: number
        }[]
      }
      ins_commission_bank_accounts: {
        Args: never
        Returns: {
          bank_name: string
          currency: string
          id: string
          kind: string
          name: string
        }[]
      }
      ins_commission_mode_readiness: {
        Args: never
        Returns: {
          agreed_ref: string
          effective_from: string
          insurer_code: string
          insurer_id: string
          insurer_name: string
          mode: string
          says: string
          source: string
          will_bind: boolean
        }[]
      }
      ins_commission_recognition_mode: {
        Args: { p_policy_id: string }
        Returns: string
      }
      ins_create_claim: {
        Args: {
          p_accept_out_of_period?: boolean
          p_insurer_claim_ref?: string
          p_late_reason?: string
          p_loss_date: string
          p_loss_description: string
          p_notified_date: string
          p_policy_id: string
          p_reserve_amount?: number
        }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_create_policy:
        | {
            Args: {
              p_agent_id: string
              p_branch_id: string
              p_client_id: string
              p_commission_rate_pct: number
              p_currency: string
              p_expiry_date: string
              p_gross_premium: number
              p_inception_date: string
              p_insurer_id: string
              p_notes?: string
              p_product_line_id: string
              p_risk_description?: string
              p_sum_insured: number
            }
            Returns: {
              accounting_config_snapshot: Json | null
              agent_id: string | null
              bound_at: string | null
              bound_by: string | null
              branch_id: string | null
              client_id: string
              commission_amount: number | null
              commission_rate_pct: number
              commission_recognition_override: string | null
              created_at: string
              created_by: string | null
              currency: string
              expiry_date: string
              gross_premium: number
              id: string
              import_batch_id: string | null
              inception_date: string
              insurer_id: string
              journal_entry_id: string | null
              migrated_at: string | null
              net_premium_to_insurer: number | null
              notes: string | null
              policy_no: string
              product_line_id: string
              renewal_of_id: string | null
              risk_description: string | null
              status: string
              statutory_charges_ack: Json | null
              sum_insured: number
              tenant_id: string
              transaction_type: string
              updated_at: string
            }
            SetofOptions: {
              from: "*"
              to: "ins_policies"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: {
              p_client_id: string
              p_commission_rate_pct: number
              p_currency: string
              p_expiry_date: string
              p_gross_premium: number
              p_inception_date: string
              p_insurer_id: string
              p_notes?: string
              p_product_line_id: string
              p_risk_description?: string
              p_sum_insured: number
            }
            Returns: {
              accounting_config_snapshot: Json | null
              agent_id: string | null
              bound_at: string | null
              bound_by: string | null
              branch_id: string | null
              client_id: string
              commission_amount: number | null
              commission_rate_pct: number
              commission_recognition_override: string | null
              created_at: string
              created_by: string | null
              currency: string
              expiry_date: string
              gross_premium: number
              id: string
              import_batch_id: string | null
              inception_date: string
              insurer_id: string
              journal_entry_id: string | null
              migrated_at: string | null
              net_premium_to_insurer: number | null
              notes: string | null
              policy_no: string
              product_line_id: string
              renewal_of_id: string | null
              risk_description: string | null
              status: string
              statutory_charges_ack: Json | null
              sum_insured: number
              tenant_id: string
              transaction_type: string
              updated_at: string
            }
            SetofOptions: {
              from: "*"
              to: "ins_policies"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      ins_create_quote: {
        Args: {
          p_client_id: string
          p_commission_rate_pct: number
          p_currency: string
          p_gross_premium: number
          p_insurer_id: string
          p_notes?: string
          p_product_line_id: string
          p_sum_insured: number
          p_valid_until?: string
        }
        Returns: {
          accepted_policy_id: string | null
          client_id: string
          commission_rate_pct: number
          created_at: string
          created_by: string | null
          currency: string
          decided_at: string | null
          decided_by: string | null
          gross_premium: number
          id: string
          insurer_id: string
          insurer_ref: string | null
          notes: string | null
          product_line_id: string
          quote_no: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          sum_insured: number
          tenant_id: string
          updated_at: string
          valid_until: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_quotes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_create_renewal_draft: {
        Args: { p_policy_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_create_renewal_drafts: {
        Args: { p_policy_ids: string[] }
        Returns: Json
      }
      ins_dashboard_summary: {
        Args: { p_from: string; p_include_imported?: boolean; p_to: string }
        Returns: {
          cancellations: number
          claims_outstanding: number
          commission_earned: number
          currency: string
          endorsements: number
          gross_written: number
          net_written: number
          open_claim_count: number
          outstanding_premium: number
          overdue_premium: number
          policy_count: number
          premium_collected: number
          reversals: number
        }[]
      }
      ins_decide_cancellation_cash: {
        Args: { p_decision: string; p_reason: string; p_request_id: string }
        Returns: {
          adjustment_id: string | null
          amount: number
          bank_account_id: string
          cancellation_id: string
          cash_date: string
          checked_at: string | null
          checker_id: string | null
          created_at: string
          decision_reason: string | null
          id: string
          kind: string
          maker_id: string
          notes: string
          operation_txid: number | null
          reference: string
          request_key: string
          settlement_id: string | null
          status: string
          tenant_id: string
          to_bank_account_id: string | null
          to_settlement_id: string | null
          voided_by_request_id: string | null
          voids_request_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_cancellation_cash_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_decide_insurer_statement: {
        Args: { p_notes?: string; p_statement_id: string; p_status: string }
        Returns: {
          created_at: string
          created_by: string | null
          id: string
          insurer_id: string
          notes: string | null
          period_from: string
          period_to: string
          received_date: string
          statement_ref: string
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_statements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_decide_policy: {
        Args: { p_decision: string; p_note?: string; p_policy_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_decide_policy_cancellation: {
        Args: {
          p_accept_manual_exception?: boolean
          p_cancellation_id: string
          p_decision: string
          p_review_note: string
        }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_no: string | null
          cash_at_posting: Json | null
          charge_refunds: Json
          checked_at: string | null
          checked_by: string | null
          clearing_gl_account_id: string | null
          effective_date: string
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          refund_item_id: string | null
          request_key: string
          review_note: string | null
          settlement_date: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_cancellations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_decide_policy_cash_request: {
        Args: { p_decision: string; p_reason?: string; p_request_id: string }
        Returns: {
          amount: number
          bank_account_id: string
          cash_date: string
          checked_at: string | null
          checker_id: string | null
          created_at: string
          decision_reason: string | null
          id: string
          insurer_share_id: string | null
          kind: string
          maker_id: string
          notes: string | null
          operation_txid: number | null
          policy_id: string
          reference: string | null
          request_key: string
          settlement_id: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_cash_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_decide_policy_endorsement: {
        Args: {
          p_accept_manual_exception?: boolean
          p_decision: string
          p_endorsement_id: string
          p_review_note: string
        }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_journal_id: string | null
          cancellation_no: string | null
          cancellation_note: string | null
          cancellation_operation_txid: number | null
          cancelled_at: string | null
          cancelled_by: string | null
          changes: Json
          checked_at: string | null
          checked_by: string | null
          commission_entry_ids: Json
          credit_note_ids: Json
          effective_date: string
          endorsement_no: string | null
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          premium_item_id: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          request_key: string
          review_note: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_endorsements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_decide_quote: {
        Args: { p_decision: string; p_insurer_ref?: string; p_quote_id: string }
        Returns: {
          accepted_policy_id: string | null
          client_id: string
          commission_rate_pct: number
          created_at: string
          created_by: string | null
          currency: string
          decided_at: string | null
          decided_by: string | null
          gross_premium: number
          id: string
          insurer_id: string
          insurer_ref: string | null
          notes: string | null
          product_line_id: string
          quote_no: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          sum_insured: number
          tenant_id: string
          updated_at: string
          valid_until: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_quotes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_decide_refund: {
        Args: { p_comment: string; p_decision: string; p_refund_id: string }
        Returns: {
          advance_id: string
          amount: number
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_reason: string | null
          id: string
          party_account_id: string
          reason: string
          refund_no: string
          requested_at: string
          requested_by: string
          required_level: number | null
          required_role: string | null
          required_stage_id: string | null
          settlement_id: string | null
          split_detail: string | null
          split_flagged: boolean
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_refund_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_dispose_open_item: {
        Args: {
          p_amount: number
          p_counterparty_gl_account_id: string
          p_entry_date?: string
          p_kind: string
          p_open_item_id: string
          p_reason: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          control_role: string
          counterparty_gl_account_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          journal_entry_id: string
          kind: string
          open_item_id: string
          party_account_id: string
          reason: string
          side: string
          source_id: string | null
          source_type: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_open_item_dispositions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_earn_commission_on_collection: {
        Args: { p_reverse: boolean; p_settlement_id: string }
        Returns: number
      }
      ins_earn_commission_pro_rata: {
        Args: { p_reverse: boolean; p_settlement_id: string }
        Returns: number
      }
      ins_end_insurer_commission_terms: {
        Args: { p_ends_on: string; p_id: string; p_reason: string }
        Returns: {
          agreed_ref: string
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          id: string
          insurer_id: string
          mode: string
          proposed_at: string
          proposed_by: string
          rationale: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_commission_terms"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_end_insurer_product_rate: {
        Args: { p_effective_to: string; p_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          id: string
          insurer_id: string
          product_line_id: string
          rate: number
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_product_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_end_intermediary_term: {
        Args: { p_effective_to: string; p_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          basis: string
          created_at: string
          currency: string | null
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          fixed_amount: number | null
          id: string
          intermediary_id: string
          product_line_id: string | null
          rate_pct: number | null
          source_ref: string | null
          status: string
          tenant_id: string
          tier_from_amount: number | null
          tier_to_amount: number | null
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_intermediary_terms"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_endorsement_mappings: {
        Args: { p_clearing_gl_account_id: string; p_policy_id: string }
        Returns: Json
      }
      ins_endorsement_review_position: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      ins_endorsement_settlement_position: {
        Args: { p_endorsement_id: string }
        Returns: Json
      }
      ins_endorsement_unwind_position: {
        Args: { p_endorsement_id: string }
        Returns: Json
      }
      ins_ensure_client_account: {
        Args: { p_ins_client_id: string }
        Returns: string
      }
      ins_ensure_insurer_account: {
        Args: { p_insurer_id: string }
        Returns: string
      }
      ins_escalate_missed_reconciliations: {
        Args: { p_as_of?: string }
        Returns: {
          bank_account_id: string
          bank_name: string
          escalated: boolean
          incident_id: string
          missed_days: number
        }[]
      }
      ins_fee_withholding_position: { Args: never; Returns: Json }
      ins_finance_pending_approvals: {
        Args: never
        Returns: {
          amount: number
          client_name: string
          currency: string
          insurer_name: string
          is_mine: boolean
          item_id: string
          item_type: string
          kind: string
          policy_id: string
          policy_no: string
          submitted_at: string
          submitted_by_name: string
        }[]
      }
      ins_generate_renewal_notices: {
        Args: never
        Returns: {
          notice_id: string
          policy_id: string
        }[]
      }
      ins_import_accept_opening: {
        Args: { p_batch_id: string; p_note?: string }
        Returns: Json
      }
      ins_import_commit_policies: {
        Args: { p_batch_id: string }
        Returns: Json
      }
      ins_import_control_diff: { Args: { p_batch_id: string }; Returns: Json }
      ins_import_control_rows: {
        Args: { p_batch_id: string }
        Returns: {
          control_amount: number
          currency: string
          imported_amount: number
          measure: string
        }[]
      }
      ins_import_create_batch: {
        Args: { p_cut_over_date: string; p_label: string }
        Returns: {
          accounting_policy_version: number
          committed_at: string | null
          committed_by: string | null
          control_override_at: string | null
          control_override_by: string | null
          control_override_diff: Json | null
          control_override_reason: string | null
          control_totals: Json
          control_totals_synced_at: string | null
          created_at: string
          created_by: string | null
          cut_over_date: string
          error_count: number
          id: string
          label: string
          opening_accept_note: string | null
          opening_accepted_at: string | null
          opening_accepted_by: string | null
          opening_accepted_diff: Json | null
          opening_posted_at: string | null
          opening_posted_by: string | null
          status: string
          tenant_id: string
          updated_at: string
          validated_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_import_batches"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_import_history_add:
        | {
            Args: {
              p_amount: number
              p_batch_id: string
              p_date: string
              p_kind: string
              p_policy_id: string
              p_reference: string
            }
            Returns: string
          }
        | {
            Args: {
              p_amount: number
              p_batch_id: string
              p_date: string
              p_insurer_id: string
              p_kind: string
              p_policy_id: string
              p_reference: string
            }
            Returns: string
          }
      ins_import_opening_report: {
        Args: { p_batch_id: string }
        Returns: {
          control_amount: number
          currency: string
          match: boolean
          measure: string
          open_item_amount: number
          posted_amount: number
          subledger_match: boolean
        }[]
      }
      ins_import_override_control_totals: {
        Args: { p_batch_id: string; p_reason: string }
        Returns: Json
      }
      ins_import_pick_num: {
        Args: { p_keys: string[]; p_raw: Json }
        Returns: number
      }
      ins_import_post_opening_position: {
        Args: { p_batch_id: string }
        Returns: Json
      }
      ins_import_promote_history: {
        Args: { p_batch_id: string }
        Returns: Json
      }
      ins_import_reconciliation: {
        Args: { p_batch_id: string }
        Returns: {
          control_amount: number
          currency: string
          imported_amount: number
          match: boolean
          measure: string
        }[]
      }
      ins_import_record_history: {
        Args: { p_batch_id: string; p_receipts: Json; p_remittances: Json }
        Returns: Json
      }
      ins_import_refresh_control_totals: {
        Args: { p_batch_id: string }
        Returns: Json
      }
      ins_import_remittance_detail_state: {
        Args: { p_batch_id: string; p_policy_id: string; p_tenant_id: string }
        Returns: string
      }
      ins_import_reopen_opening: {
        Args: { p_batch_id: string; p_reason: string }
        Returns: Json
      }
      ins_import_save_profile: {
        Args: { p_mapping: Json; p_name: string }
        Returns: {
          created_at: string
          created_by: string | null
          id: string
          mapping: Json
          name: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_import_profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_import_stage_rows: {
        Args: {
          p_batch_id: string
          p_replace?: boolean
          p_rows: Json
          p_sheet: string
        }
        Returns: number
      }
      ins_import_sync_control_totals: {
        Args: { p_batch_id: string }
        Returns: Json
      }
      ins_import_validate_batch: { Args: { p_batch_id: string }; Returns: Json }
      ins_insurer_commission_statement_data: {
        Args: { p_insurer_id: string }
        Returns: Json
      }
      ins_insurer_remittance_position: {
        Args: { p_as_of?: string }
        Returns: {
          currency: string
          earliest_deadline: string
          earliest_receipt: string
          insurer_id: string
          insurer_name: string
          status: string
          unremitted_amount: number
        }[]
      }
      ins_insurer_statement_reconciliation: {
        Args: { p_statement_id: string }
        Returns: {
          field: string
          insurer_amount: number
          line_id: string
          match: boolean
          our_amount: number
          policy_id: string
          policy_no: string
        }[]
      }
      ins_intermediary_chain_has: {
        Args: { p_start: string; p_target: string; p_tenant: string }
        Returns: boolean
      }
      ins_intermediary_is_broker_paid: {
        Args: { p_intermediary_id: string }
        Returns: boolean
      }
      ins_intermediary_term_in_force: {
        Args: {
          p_intermediary_id: string
          p_on: string
          p_product_line_id?: string
        }
        Returns: string
      }
      ins_issue_certificate: {
        Args: { p_issued_to: string; p_risk_id: string; p_serial_no: string }
        Returns: string
      }
      ins_item_paid_amount: {
        Args: { p_open_item_id: string }
        Returns: number
      }
      ins_link_policy_risk: {
        Args: { p_policy_id: string; p_risk_id: string }
        Returns: undefined
      }
      ins_load_certificate_range: {
        Args: {
          p_from: number
          p_prefix: string
          p_to: number
          p_width?: number
        }
        Returns: number
      }
      ins_local_date: { Args: { p_ts: string }; Returns: string }
      ins_local_today: { Args: never; Returns: string }
      ins_log_claim_correspondence: {
        Args: {
          p_body?: string
          p_channel?: string
          p_claim_id: string
          p_direction: string
          p_reference?: string
          p_subject: string
        }
        Returns: {
          body: string | null
          channel: string
          claim_id: string
          created_by: string | null
          direction: string
          id: string
          occurred_at: string
          reference: string | null
          subject: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_correspondence"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_log_endorsement_note: {
        Args: { p_endorsement_id: string; p_note: string }
        Returns: {
          created_at: string
          created_by: string | null
          endorsement_id: string
          id: string
          note: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_endorsement_notes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_mark_renewal_notice_sent: {
        Args: { p_channel?: string; p_notice_id: string }
        Returns: {
          channel: string
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          notice_no: string
          policy_id: string
          sent_at: string | null
          sent_by: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_renewal_notices"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_notify: {
        Args: {
          p_body: string
          p_exclude: string[]
          p_link: string
          p_recipients: string[]
          p_tenant: string
          p_title: string
          p_type: string
        }
        Returns: undefined
      }
      ins_notify_finance_users: {
        Args: { p_tenant: string }
        Returns: string[]
      }
      ins_notify_insurance_users: {
        Args: { p_roles: string[]; p_tenant: string }
        Returns: string[]
      }
      ins_opening_accepted_for: { Args: { p_tenant: string }; Returns: boolean }
      ins_pay_claim_instalment: {
        Args: {
          p_bank_account_id: string
          p_evidence_ref: string
          p_instalment_id: string
          p_notes?: string
          p_payment_date: string
          p_reference: string
        }
        Returns: {
          amount: number
          claim_id: string
          claim_payment_id: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          evidence_ref: string | null
          expected_on: string
          id: string
          instalment_no: number
          notes: string | null
          paid_amount: number | null
          paid_on: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_instalments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_place_quote: {
        Args: { p_quote_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_policy_billed_amount: {
        Args: { p_policy_id: string }
        Returns: number
      }
      ins_policy_cancellation_context: {
        Args: { p_offset?: number; p_policy_id: string }
        Returns: Json
      }
      ins_policy_cash_bank_accounts: {
        Args: never
        Returns: {
          account_number: string | null
          bank_name: string | null
          created_at: string
          created_by: string | null
          currency: string
          gl_account_id: string | null
          id: string
          is_active: boolean
          kind: string
          name: string
          tenant_id: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "fin_bank_accounts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ins_policy_cash_policies: {
        Args: { p_offset?: number; p_search?: string }
        Returns: {
          client_name: string
          currency: string
          id: string
          insurer_name: string
          policy_no: string
          status: string
        }[]
      }
      ins_policy_cash_position: { Args: { p_policy_id: string }; Returns: Json }
      ins_policy_cash_require_finance: { Args: never; Returns: undefined }
      ins_policy_cash_totals: { Args: { p_policy_id: string }; Returns: Json }
      ins_policy_cash_validate: {
        Args: {
          p_amount: number
          p_bank_id: string
          p_date: string
          p_kind: string
          p_policy_id: string
          p_share_id?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          document_date: string
          document_no: string
          due_date: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          party_account_id: string
          side: string
          source_id: string | null
          source_type: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_open_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_policy_charge_income_accounts: {
        Args: never
        Returns: {
          account_code: string
          id: string
          name: string
        }[]
      }
      ins_policy_endorsement_receipts: {
        Args: { p_policy_id: string }
        Returns: number
      }
      ins_policy_financial_details: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      ins_policy_reversal_context: {
        Args: { p_in_progress?: boolean; p_policy_id: string }
        Returns: Json
      }
      ins_policy_reversal_eligibility: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      ins_posting_role_readiness: {
        Args: never
        Returns: {
          account_code: string
          account_name: string
          account_role: string
          blocks: string
          mapped: boolean
          says: string
        }[]
      }
      ins_prepare_client_money_reconciliation: {
        Args: {
          p_bank_account_id: string
          p_for_date?: string
          p_statement_balance?: number
        }
        Returns: {
          bank_account_id: string
          book_balance: number
          created_at: string
          currency: string
          difference: number | null
          id: string
          prepared_at: string
          prepared_by: string
          reconciled_for: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          statement_balance: number | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_client_money_reconciliations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_prepare_endorsement_cancellation: {
        Args: { p_endorsement_id: string; p_reason: string }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_journal_id: string | null
          cancellation_no: string | null
          cancellation_note: string | null
          cancellation_operation_txid: number | null
          cancelled_at: string | null
          cancelled_by: string | null
          changes: Json
          checked_at: string | null
          checked_by: string | null
          commission_entry_ids: Json
          credit_note_ids: Json
          effective_date: string
          endorsement_no: string | null
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          premium_item_id: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          request_key: string
          review_note: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_endorsements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_prepare_policy_cancellation: {
        Args: { p_cancellation_id: string; p_clearing_gl_account_id: string }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_no: string | null
          cash_at_posting: Json | null
          charge_refunds: Json
          checked_at: string | null
          checked_by: string | null
          clearing_gl_account_id: string | null
          effective_date: string
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          refund_item_id: string | null
          request_key: string
          review_note: string | null
          settlement_date: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_cancellations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_prepare_policy_endorsement: {
        Args: { p_clearing_gl_account_id: string; p_endorsement_id: string }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_journal_id: string | null
          cancellation_no: string | null
          cancellation_note: string | null
          cancellation_operation_txid: number | null
          cancelled_at: string | null
          cancelled_by: string | null
          changes: Json
          checked_at: string | null
          checked_by: string | null
          commission_entry_ids: Json
          credit_note_ids: Json
          effective_date: string
          endorsement_no: string | null
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          premium_item_id: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          request_key: string
          review_note: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_endorsements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_preview_policy_cancellation: {
        Args: {
          p_charge_refunds: Json
          p_effective_date: string
          p_insurer_terms: Json
          p_policy_id: string
        }
        Returns: Json
      }
      ins_preview_policy_endorsement: {
        Args: {
          p_changes: Json
          p_effective_date: string
          p_insurer_terms: Json
          p_policy_id: string
        }
        Returns: Json
      }
      ins_price_charges: {
        Args: {
          p_commission_amount: number
          p_currency?: string
          p_gross_premium: number
          p_net_premium: number
          p_on?: string
          p_product_line_code?: string
          p_tenant_id: string
        }
        Returns: {
          amount: number
          basis: string
          catalogue_id: string
          catalogue_version: number
          charge_class: string
          code: string
          collector: string
          name: string
          payable_account_id: string
          payable_role: string
          recipient_kind: string
          recipient_name: string
          snapshot: Json
          warnings: string[]
        }[]
      }
      ins_price_charges_for: {
        Args: {
          p_currency?: string
          p_on?: string
          p_params: Json
          p_product_line_code?: string
          p_tenant_id: string
        }
        Returns: {
          amount: number
          basis: string
          catalogue_id: string
          catalogue_version: number
          charge_class: string
          code: string
          collector: string
          name: string
          payable_account_id: string
          payable_role: string
          recipient_kind: string
          recipient_name: string
          snapshot: Json
          warnings: string[]
        }[]
      }
      ins_propose_insurer_commission_terms: {
        Args: {
          p_agreed_ref: string
          p_effective_from: string
          p_effective_to?: string
          p_insurer_id: string
          p_mode: string
          p_rationale: string
        }
        Returns: {
          agreed_ref: string
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          id: string
          insurer_id: string
          mode: string
          proposed_at: string
          proposed_by: string
          rationale: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_commission_terms"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_propose_policy_endorsement: {
        Args: {
          p_changes: Json
          p_effective_date: string
          p_insurer_terms: Json
          p_policy_id: string
          p_reason: string
          p_request_key: string
        }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_journal_id: string | null
          cancellation_no: string | null
          cancellation_note: string | null
          cancellation_operation_txid: number | null
          cancelled_at: string | null
          cancelled_by: string | null
          changes: Json
          checked_at: string | null
          checked_by: string | null
          commission_entry_ids: Json
          credit_note_ids: Json
          effective_date: string
          endorsement_no: string | null
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          premium_item_id: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          request_key: string
          review_note: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_endorsements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_raise_claim_recovery: {
        Args: {
          p_amount: number
          p_claim_id: string
          p_credit_gl_account_id: string
          p_kind: string
          p_payer_party_account_id: string
          p_raised_on?: string
          p_reason: string
        }
        Returns: {
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          credit_gl_account_id: string
          currency: string
          id: string
          journal_entry_id: string | null
          kind: string
          open_item_id: string | null
          payer_party_account_id: string
          raised_on: string
          reason: string
          received_amount: number
          recovery_no: string
          status: string
          tenant_id: string
          updated_at: string
          written_off_amount: number
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_recoveries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_receive_claim_recovery: {
        Args: {
          p_amount: number
          p_bank_account_id: string
          p_notes?: string
          p_received_on: string
          p_recovery_id: string
          p_reference?: string
        }
        Returns: {
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          credit_gl_account_id: string
          currency: string
          id: string
          journal_entry_id: string | null
          kind: string
          open_item_id: string | null
          payer_party_account_id: string
          raised_on: string
          reason: string
          received_amount: number
          recovery_no: string
          status: string
          tenant_id: string
          updated_at: string
          written_off_amount: number
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_recoveries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_recognise_claim_receivable: {
        Args: { p_claim_id: string; p_insurer_confirmation: string }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_record_cancellation_date_evidence: {
        Args: {
          p_cancellation_id: string
          p_evidence_date: string
          p_evidence_kind: string
          p_evidence_ref: string
          p_note?: string
          p_request_key?: string
        }
        Returns: {
          about_date: string
          cancellation_id: string | null
          evidence_date: string
          evidence_kind: string
          evidence_ref: string
          id: string
          note: string | null
          recorded_at: string
          recorded_by: string
          request_key: string | null
          tenant_id: string
          the_date: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_cancellation_date_evidence"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_record_charge_allocations: {
        Args: { p_policy_id: string; p_source?: string }
        Returns: number
      }
      ins_record_claim_payment: {
        Args: {
          p_amount: number
          p_claim_id: string
          p_notes?: string
          p_payment_date: string
          p_reference: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          id: string
          kind: string
          notes: string | null
          payment_date: string
          reference: string | null
          settlement_id: string | null
          status: string
          tenant_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_record_claim_payout: {
        Args: {
          p_amount: number
          p_bank_account_id: string
          p_claim_id: string
          p_notes?: string
          p_payment_date: string
          p_reference?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          id: string
          kind: string
          notes: string | null
          payment_date: string
          reference: string | null
          settlement_id: string | null
          status: string
          tenant_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_record_claim_receipt: {
        Args: {
          p_amount: number
          p_bank_account_id: string
          p_claim_id: string
          p_notes?: string
          p_receipt_date: string
          p_reference?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          id: string
          kind: string
          notes: string | null
          payment_date: string
          reference: string | null
          settlement_id: string | null
          status: string
          tenant_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_record_client_advance: {
        Args: {
          p_amount: number
          p_bank_account_id: string
          p_client_id: string
          p_notes?: string
          p_received_on: string
          p_reference?: string
        }
        Returns: {
          amount: number
          applied_amount: number
          applied_at: string | null
          applied_policy_id: string | null
          client_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          journal_entry_id: string | null
          notes: string | null
          open_item_id: string
          receipt_settlement_id: string
          received_on: string
          reference: string | null
          refund_journal_id: string | null
          refunded_amount: number
          refunded_at: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_client_advances"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_record_death_claim: {
        Args: {
          p_deceased_on: string
          p_description: string
          p_loss_date: string
          p_notified_date: string
          p_policy_id: string
          p_representative_authority: string
          p_representative_contact: string
          p_representative_name: string
          p_representative_relationship: string
          p_reserve_amount?: number
        }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_record_fee_withholding: {
        Args: {
          p_basis: string
          p_cash_request_id: string
          p_reason: string
          p_wht_amount: number
          p_wht_rate_pct?: number
        }
        Returns: Json
      }
      ins_record_insurer_statement: {
        Args: {
          p_insurer_id: string
          p_lines: Json
          p_notes?: string
          p_period_from: string
          p_period_to: string
          p_statement_ref: string
        }
        Returns: {
          created_at: string
          created_by: string | null
          id: string
          insurer_id: string
          notes: string | null
          period_from: string
          period_to: string
          received_date: string
          statement_ref: string
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_statements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_record_renewal_outcome: {
        Args: { p_outcome: string; p_policy_id: string; p_reason: string }
        Returns: {
          id: string
          outcome: string
          policy_id: string
          reason: string
          recorded_at: string
          recorded_by: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_renewal_outcomes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_refund_client_advance: {
        Args: {
          p_advance_id: string
          p_amount: number
          p_bank_account_id: string
          p_reason: string
          p_refunded_on: string
        }
        Returns: {
          amount: number
          applied_amount: number
          applied_at: string | null
          applied_policy_id: string | null
          client_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          journal_entry_id: string | null
          notes: string | null
          open_item_id: string
          receipt_settlement_id: string
          received_on: string
          reference: string | null
          refund_journal_id: string | null
          refunded_amount: number
          refunded_at: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_client_advances"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_refund_required_level: {
        Args: { p_amount: number }
        Returns: {
          approver_role: string
          level: number
          stage_id: string
          threshold_amount: number
        }[]
      }
      ins_register_client: {
        Args: {
          p_client_type?: string
          p_email?: string
          p_name: string
          p_phone?: string
          p_risk_rating?: string
          p_tax_id?: string
        }
        Returns: {
          client_id: string
          client_type: string
          created_at: string
          created_by: string | null
          id: string
          kyc_status: string
          party_account_id: string | null
          relationship_owner_id: string | null
          risk_rating: string
          tax_id: string | null
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_clients"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_register_risk: {
        Args: {
          p_chassis_no?: string
          p_client_id: string
          p_description: string
          p_engine_no?: string
          p_make?: string
          p_model?: string
          p_product_line_id: string
          p_reg_no?: string
          p_risk_type: string
          p_sum_insured?: number
          p_year_made?: number
        }
        Returns: string
      }
      ins_release_shortage: {
        Args: { p_incident_id: string; p_note: string }
        Returns: {
          bank_account_id: string | null
          created_at: string
          currency: string
          detail: Json
          detected_automatically: boolean
          detected_by: string | null
          detected_on: string
          id: string
          incident_no: string | null
          kind: string
          release_note: string | null
          released_at: string | null
          released_by: string | null
          shortage: number
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_client_money_incidents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_remittance_due_date: {
        Args: { p_receipt_date: string; p_tenant_id: string }
        Returns: string
      }
      ins_renewal_notification_sweep: { Args: never; Returns: number }
      ins_reopen_claim: {
        Args: { p_claim_id: string; p_reason: string }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_report_cancellation_register: {
        Args: { p_from: string; p_include_imported?: boolean; p_to: string }
        Returns: {
          cancellation_id: string
          cancellation_no: string
          client_name: string
          commission_clawback: number
          currency: string
          effective_date: string
          insurer_name: string
          policy_id: string
          policy_no: string
          posting_date: string
          product_line_name: string
          reason: string
          retained_commission: number
          return_premium: number
          total_insurer_credit: number
        }[]
      }
      ins_report_cancellations: {
        Args: {
          p_from: string
          p_group_by?: string
          p_include_imported?: boolean
          p_to: string
        }
        Returns: {
          cancellation_count: number
          commission_clawback: number
          currency: string
          group_key: string
          group_label: string
          retained_commission: number
          return_premium: number
          total_insurer_credit: number
        }[]
      }
      ins_report_claims_ageing: {
        Args: { p_as_of?: string; p_group_by?: string }
        Returns: {
          age_bucket: string
          claim_count: number
          currency: string
          group_key: string
          group_label: string
          oldest_age_days: number
          outstanding_total: number
          reserve_total: number
        }[]
      }
      ins_report_claims_register: {
        Args: { p_as_of?: string; p_scope?: string }
        Returns: {
          age_bucket: string
          age_days: number
          approved_amount: number
          claim_id: string
          claim_no: string
          client_id: string
          client_name: string
          currency: string
          days_since_activity: number
          insurer_claim_ref: string
          insurer_id: string
          insurer_name: string
          is_open: boolean
          loss_date: string
          notified_date: string
          outstanding_amount: number
          paid_as_at: number
          policy_id: string
          policy_no: string
          product_line_id: string
          product_line_name: string
          reserve_as_at: number
          status_as_at: string
        }[]
      }
      ins_report_commission_earned: {
        Args: {
          p_from: string
          p_group_by?: string
          p_include_imported?: boolean
          p_to: string
        }
        Returns: {
          cancellations: number
          currency: string
          endorsements: number
          group_key: string
          group_label: string
          net_earned: number
          other: number
          placement: number
          policy_count: number
          recognised: number
          reversed: number
        }[]
      }
      ins_report_commission_receivable: {
        Args: { p_as_of?: string }
        Returns: {
          age_bucket: string
          billed: number
          credited: number
          currency: string
          days_overdue: number
          document_date: string
          document_no: string
          due_date: string
          insurer_id: string
          insurer_name: string
          open_item_id: string
          outstanding: number
          policy_id: string
          policy_no: string
          received: number
        }[]
      }
      ins_report_insurer_performance: {
        Args: { p_from: string; p_include_imported?: boolean; p_to: string }
        Returns: {
          cancelled_policy_count: number
          claim_count: number
          claims_incurred: number
          claims_outstanding: number
          claims_paid: number
          commission: number
          commission_pct: number
          currency: string
          insurer_id: string
          insurer_name: string
          loss_ratio_pct: number
          open_claim_count: number
          policy_count: number
          premium_placed: number
        }[]
      }
      ins_report_outstanding_premium: {
        Args: { p_as_of?: string }
        Returns: {
          age_bucket: string
          billed: number
          client_id: string
          client_name: string
          credited: number
          currency: string
          days_overdue: number
          document_date: string
          document_no: string
          due_date: string
          open_item_id: string
          outstanding: number
          policy_id: string
          policy_no: string
          received: number
        }[]
      }
      ins_report_premium_collected: {
        Args: { p_from: string; p_group_by?: string; p_to: string }
        Returns: {
          collected: number
          currency: string
          group_key: string
          group_label: string
          receipt_count: number
        }[]
      }
      ins_report_production: {
        Args: {
          p_from: string
          p_group_by?: string
          p_include_imported?: boolean
          p_to: string
        }
        Returns: {
          cancellations: number
          currency: string
          endorsements: number
          group_key: string
          group_label: string
          net_written: number
          new_business: number
          policy_count: number
          reversals: number
        }[]
      }
      ins_report_renewal_retention: {
        Args: {
          p_from: string
          p_group_by?: string
          p_include_imported?: boolean
          p_to: string
        }
        Returns: {
          currency: string
          due_count: number
          expiring_premium: number
          group_key: string
          group_label: string
          lost_count: number
          renewed_count: number
          renewed_premium: number
          retention_count_pct: number
          retention_premium_pct: number
          unresolved_count: number
          upcoming_count: number
        }[]
      }
      ins_report_renewals: {
        Args: { p_from: string; p_include_imported?: boolean; p_to: string }
        Returns: {
          agent_id: string
          agent_name: string
          branch_id: string
          branch_name: string
          client_id: string
          client_name: string
          currency: string
          days_to_expiry: number
          expiring_premium: number
          expiry_date: string
          insurer_id: string
          insurer_name: string
          outcome: string
          outcome_reason: string
          policy_id: string
          policy_no: string
          product_line_id: string
          product_line_name: string
          renewal_policy_id: string
          renewal_policy_no: string
          renewal_premium: number
        }[]
      }
      ins_report_statutory_charge_exceptions: {
        Args: { p_from: string; p_include_imported?: boolean; p_to: string }
        Returns: {
          booked_amount: number
          check_name: string
          difference: number
          insurer_name: string
          policy_id: string
          policy_no: string
          recorded_amount: number
        }[]
      }
      ins_report_statutory_charge_trace: {
        Args: {
          p_from: string
          p_include_imported?: boolean
          p_include_manual?: boolean
          p_to: string
        }
        Returns: {
          amount: number
          basis: string
          charge_class: string
          charge_code: string
          charge_id: string
          charge_name: string
          client_name: string
          cohort_month: string
          collector: string
          currency: string
          event_date: string
          insurer_id: string
          insurer_name: string
          payable_role: string
          policy_id: string
          policy_no: string
          policy_status: string
          recipient_name: string
          settlement_id: string
          settlement_no: string
          stage: string
        }[]
      }
      ins_report_statutory_charges: {
        Args: {
          p_from: string
          p_group_by?: string
          p_include_imported?: boolean
          p_include_manual?: boolean
          p_to: string
        }
        Returns: {
          assessed: number
          collected: number
          currency: string
          group_key: string
          group_label: string
          held_unremitted: number
          policy_count: number
          remitted: number
          remitter: string
          uncollected: number
        }[]
      }
      ins_request_refund: {
        Args: { p_advance_id: string; p_amount: number; p_reason: string }
        Returns: {
          advance_id: string
          amount: number
          currency: string
          decided_at: string | null
          decided_by: string | null
          decision_reason: string | null
          id: string
          party_account_id: string
          reason: string
          refund_no: string
          requested_at: string
          requested_by: string
          required_level: number | null
          required_role: string | null
          required_stage_id: string | null
          settlement_id: string | null
          split_detail: string | null
          split_flagged: boolean
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_refund_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_reverse_policy: {
        Args: {
          p_policy_id: string
          p_reason: string
          p_reissue: boolean
          p_request_key: string
        }
        Returns: {
          accounting_policy_version: number
          accounting_treatment: string
          id: string
          insurer_credit_note_id: string | null
          insurer_journal_entry_id: string | null
          operation_txid: number
          original_journal_entry_id: string
          original_policy_id: string
          outcome: string
          premium_credit_note_id: string | null
          premium_journal_entry_id: string | null
          reason: string
          reissue_requested: boolean
          replacement_policy_id: string | null
          request_key: string
          reversal_date: string
          reversed_at: string
          reversed_by: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_reversals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_review_client_money_reconciliation: {
        Args: { p_id: string; p_note: string }
        Returns: {
          bank_account_id: string
          book_balance: number
          created_at: string
          currency: string
          difference: number | null
          id: string
          prepared_at: string
          prepared_by: string
          reconciled_for: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          statement_balance: number | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_client_money_reconciliations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_revise_claim_reserve: {
        Args: { p_claim_id: string; p_new_amount: number; p_reason: string }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_run_agent_commission_accruals: {
        Args: { p_from: string; p_reason?: string; p_to: string }
        Returns: Json
      }
      ins_save_intermediary: {
        Args: {
          p_appointment_ref?: string
          p_authorisation_basis?: string
          p_authorisation_reference?: string
          p_category?: string
          p_code?: string
          p_contact_email?: string
          p_contact_phone?: string
          p_id?: string
          p_kind?: string
          p_licence_authority?: string
          p_licence_ref?: string
          p_licence_valid_from?: string
          p_licence_valid_to?: string
          p_name?: string
          p_parent_id?: string
        }
        Returns: {
          appointment_ref: string | null
          authorisation_basis: string | null
          authorisation_reference: string | null
          category: string
          code: string
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          id: string
          kind: string
          last_changed_at: string
          last_changed_by: string | null
          licence_authority: string | null
          licence_ref: string | null
          licence_valid_from: string | null
          licence_valid_to: string | null
          name: string
          parent_id: string | null
          status: string
          tenant_id: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_intermediaries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_schedule_claim_instalments: {
        Args: { p_claim_id: string; p_instalments: Json }
        Returns: {
          amount: number
          claim_id: string
          claim_payment_id: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          evidence_ref: string | null
          expected_on: string
          id: string
          instalment_no: number
          notes: string | null
          paid_amount: number | null
          paid_on: string | null
          status: string
          tenant_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "ins_claim_instalments"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ins_set_claim_beneficiaries: {
        Args: { p_beneficiaries: Json; p_claim_id: string }
        Returns: {
          beneficiary_no: number
          claim_id: string
          contact: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          fixed_amount: number | null
          held_reason: string | null
          id: string
          name: string
          relationship: string | null
          share_pct: number | null
          status: string
          tenant_id: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "ins_claim_beneficiaries"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ins_set_claim_document: {
        Args: {
          p_claim_id: string
          p_doc_type: string
          p_note?: string
          p_status: string
        }
        Returns: {
          claim_id: string
          created_at: string
          doc_type: string
          id: string
          note: string | null
          status: string
          tenant_id: string
          updated_at: string
          updated_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_set_claim_insurer_dates: {
        Args: {
          p_claim_id: string
          p_insurer_acknowledged: string
          p_insurer_notified: string
        }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_set_claim_repudiation: {
        Args: {
          p_claim_id: string
          p_reason: string
          p_reference: string
          p_repudiation_date: string
        }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_set_claim_review_state: {
        Args: { p_claim_id: string; p_note: string; p_state: string }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_set_insurer_product_rate: {
        Args: {
          p_effective_from: string
          p_effective_to?: string
          p_insurer_id: string
          p_product_line_id: string
          p_rate: number
          p_source_ref?: string
        }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          id: string
          insurer_id: string
          product_line_id: string
          rate: number
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_product_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_set_intermediary_status: {
        Args: { p_id: string; p_note?: string; p_to: string }
        Returns: {
          appointment_ref: string | null
          authorisation_basis: string | null
          authorisation_reference: string | null
          category: string
          code: string
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          id: string
          kind: string
          last_changed_at: string
          last_changed_by: string | null
          licence_authority: string | null
          licence_ref: string | null
          licence_valid_from: string | null
          licence_valid_to: string | null
          name: string
          parent_id: string | null
          status: string
          tenant_id: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_intermediaries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_set_intermediary_term: {
        Args: {
          p_basis: string
          p_effective_from: string
          p_effective_to?: string
          p_fixed_amount?: number
          p_intermediary_id: string
          p_product_line_id?: string
          p_rate_pct?: number
          p_source_ref?: string
          p_tier_from_amount?: number
          p_tier_to_amount?: number
        }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          basis: string
          created_at: string
          currency: string | null
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          fixed_amount: number | null
          id: string
          intermediary_id: string
          product_line_id: string | null
          rate_pct: number | null
          source_ref: string | null
          status: string
          tenant_id: string
          tier_from_amount: number | null
          tier_to_amount: number | null
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_intermediary_terms"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_set_policy_commission_recognition: {
        Args: { p_mode: string; p_policy_id: string }
        Returns: undefined
      }
      ins_set_policy_financial_configuration: {
        Args: { p_charges: Json; p_policy_id: string; p_shares: Json }
        Returns: undefined
      }
      ins_set_risk_status: {
        Args: { p_risk_id: string; p_status: string }
        Returns: undefined
      }
      ins_share_basis: { Args: { p_policy_id: string }; Returns: string }
      ins_share_cash_totals: { Args: { p_share_id: string }; Returns: Json }
      ins_statutory_enforcement: {
        Args: { p_on?: string; p_tenant_id: string }
        Returns: string
      }
      ins_submit_cancellation_cash: {
        Args: {
          p_adjustment_id: string
          p_amount: number
          p_bank_account_id: string
          p_cancellation_id: string
          p_cash_date: string
          p_kind: string
          p_notes: string
          p_reference: string
          p_request_key: string
          p_to_bank_account_id: string
        }
        Returns: {
          adjustment_id: string | null
          amount: number
          bank_account_id: string
          cancellation_id: string
          cash_date: string
          checked_at: string | null
          checker_id: string | null
          created_at: string
          decision_reason: string | null
          id: string
          kind: string
          maker_id: string
          notes: string
          operation_txid: number | null
          reference: string
          request_key: string
          settlement_id: string | null
          status: string
          tenant_id: string
          to_bank_account_id: string | null
          to_settlement_id: string | null
          voided_by_request_id: string | null
          voids_request_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_cancellation_cash_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_submit_cancellation_cash_void: {
        Args: { p_reason: string; p_request_id: string; p_request_key: string }
        Returns: {
          adjustment_id: string | null
          amount: number
          bank_account_id: string
          cancellation_id: string
          cash_date: string
          checked_at: string | null
          checker_id: string | null
          created_at: string
          decision_reason: string | null
          id: string
          kind: string
          maker_id: string
          notes: string
          operation_txid: number | null
          reference: string
          request_key: string
          settlement_id: string | null
          status: string
          tenant_id: string
          to_bank_account_id: string | null
          to_settlement_id: string | null
          voided_by_request_id: string | null
          voids_request_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_cancellation_cash_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_submit_policy_cancellation: {
        Args: {
          p_charge_refunds: Json
          p_effective_date: string
          p_insurer_terms: Json
          p_policy_id: string
          p_reason: string
          p_request_key: string
        }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_no: string | null
          cash_at_posting: Json | null
          charge_refunds: Json
          checked_at: string | null
          checked_by: string | null
          clearing_gl_account_id: string | null
          effective_date: string
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          refund_item_id: string | null
          request_key: string
          review_note: string | null
          settlement_date: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_cancellations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_submit_policy_cash_request: {
        Args: {
          p_amount: number
          p_bank_account_id: string
          p_cash_date: string
          p_kind: string
          p_notes?: string
          p_policy_id: string
          p_reference?: string
          p_request_key: string
        }
        Returns: {
          amount: number
          bank_account_id: string
          cash_date: string
          checked_at: string | null
          checker_id: string | null
          created_at: string
          decision_reason: string | null
          id: string
          insurer_share_id: string | null
          kind: string
          maker_id: string
          notes: string | null
          operation_txid: number | null
          policy_id: string
          reference: string | null
          request_key: string
          settlement_id: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_cash_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_submit_policy_for_approval: {
        Args: { p_policy_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_submit_policy_share_cash_request: {
        Args: {
          p_amount: number
          p_bank_account_id: string
          p_cash_date: string
          p_insurer_share_id: string
          p_notes?: string
          p_policy_id: string
          p_reference?: string
          p_request_key: string
        }
        Returns: {
          amount: number
          bank_account_id: string
          cash_date: string
          checked_at: string | null
          checker_id: string | null
          created_at: string
          decision_reason: string | null
          id: string
          insurer_share_id: string | null
          kind: string
          maker_id: string
          notes: string | null
          operation_txid: number | null
          policy_id: string
          reference: string | null
          request_key: string
          settlement_id: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_cash_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_submit_quote: {
        Args: { p_quote_id: string }
        Returns: {
          accepted_policy_id: string | null
          client_id: string
          commission_rate_pct: number
          created_at: string
          created_by: string | null
          currency: string
          decided_at: string | null
          decided_by: string | null
          gross_premium: number
          id: string
          insurer_id: string
          insurer_ref: string | null
          notes: string | null
          product_line_id: string
          quote_no: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          sum_insured: number
          tenant_id: string
          updated_at: string
          valid_until: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_quotes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_transfer_earned_commission: {
        Args: {
          p_entry_ids?: string[]
          p_from_bank_account_id: string
          p_notes?: string
          p_to_bank_account_id: string
          p_transfer_date: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          from_bank_account_id: string
          id: string
          journal_entry_id: string | null
          notes: string | null
          status: string
          tenant_id: string
          to_bank_account_id: string
          transfer_date: string
          transfer_no: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_commission_transfers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_transition_claim: {
        Args: {
          p_amount?: number
          p_claim_id: string
          p_note?: string
          p_to: string
        }
        Returns: {
          approved_amount: number | null
          assigned_to: string | null
          claim_no: string
          claim_type: string
          created_at: string
          created_by: string | null
          deceased_on: string | null
          excess_amount: number
          excess_handling: string
          id: string
          insurer_acknowledged_date: string | null
          insurer_claim_ref: string | null
          insurer_notified_date: string | null
          late_notification: boolean
          loss_date: string
          loss_description: string
          notified_date: string
          paid_amount: number
          payment_mode: string | null
          policy_id: string
          recognised_at: string | null
          recognised_by: string | null
          representative_authority: string | null
          representative_contact: string | null
          representative_name: string | null
          representative_relationship: string | null
          repudiated_at: string | null
          repudiated_by: string | null
          repudiation_date: string | null
          repudiation_reason: string | null
          repudiation_reference: string | null
          repudiation_reopen_reason: string | null
          repudiation_reopened_at: string | null
          repudiation_reopened_by: string | null
          reserve_amount: number
          review_note: string | null
          review_state: string | null
          settled_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_unlink_policy_risk: {
        Args: { p_policy_id: string; p_risk_id: string }
        Returns: undefined
      }
      ins_unremitted_premium_report: {
        Args: { p_as_of?: string }
        Returns: {
          deadline_date: string
          insurer_id: string
          policy_id: string
          policy_no: string
          receipt_date: string
          status: string
          unremitted_amount: number
        }[]
      }
      ins_verify_claim_document: {
        Args: { p_claim_id: string; p_doc_type: string }
        Returns: {
          claim_id: string
          created_at: string
          doc_type: string
          id: string
          note: string | null
          status: string
          tenant_id: string
          updated_at: string
          updated_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_verify_intermediary: {
        Args: { p_id: string; p_note?: string }
        Returns: {
          appointment_ref: string | null
          authorisation_basis: string | null
          authorisation_reference: string | null
          category: string
          code: string
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          id: string
          kind: string
          last_changed_at: string
          last_changed_by: string | null
          licence_authority: string | null
          licence_ref: string | null
          licence_valid_from: string | null
          licence_valid_to: string | null
          name: string
          parent_id: string | null
          status: string
          tenant_id: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_intermediaries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_via_rpc: { Args: never; Returns: boolean }
      ins_void_certificate: {
        Args: { p_reason: string; p_serial_no: string; p_status: string }
        Returns: undefined
      }
      ins_void_claim_payment: {
        Args: { p_payment_id: string; p_reason: string }
        Returns: {
          accounting_policy_version: number
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          id: string
          kind: string
          notes: string | null
          payment_date: string
          reference: string | null
          settlement_id: string | null
          status: string
          tenant_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_void_commission_transfer: {
        Args: { p_reason: string; p_transfer_id: string; p_void_date?: string }
        Returns: {
          accounting_policy_version: number
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          from_bank_account_id: string
          id: string
          journal_entry_id: string | null
          notes: string | null
          status: string
          tenant_id: string
          to_bank_account_id: string
          transfer_date: string
          transfer_no: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_commission_transfers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_wht_approve_remittance: { Args: { p_id: string }; Returns: Json }
      ins_wht_pay_remittance: {
        Args: {
          p_bank_account_id: string
          p_id: string
          p_paid_on: string
          p_payment_reference: string
        }
        Returns: Json
      }
      ins_wht_position: { Args: never; Returns: Json }
      ins_wht_prepare_remittance: {
        Args: {
          p_currency?: string
          p_period_end: string
          p_period_start: string
        }
        Returns: Json
      }
      ins_wht_void_remittance: {
        Args: { p_id: string; p_reason: string }
        Returns: Json
      }
      ins_withdraw_insurer_product_rate: {
        Args: { p_id: string; p_reason: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_from: string
          effective_to: string | null
          entered_by: string | null
          id: string
          insurer_id: string
          product_line_id: string
          rate: number
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_insurer_product_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_withdraw_policy_cancellation: {
        Args: { p_cancellation_id: string; p_reason: string }
        Returns: undefined
      }
      ins_withdraw_policy_endorsement: {
        Args: { p_endorsement_id: string; p_reason: string }
        Returns: undefined
      }
      ins_write_off_claim: {
        Args: {
          p_also_write_off_insurer?: boolean
          p_amount: number
          p_claim_id: string
          p_expense_gl_account_id?: string
          p_reason?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          control_role: string
          counterparty_gl_account_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          journal_entry_id: string
          kind: string
          open_item_id: string
          party_account_id: string
          reason: string
          side: string
          source_id: string | null
          source_type: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_open_item_dispositions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ins_write_off_claim_recovery: {
        Args: { p_amount: number; p_reason: string; p_recovery_id: string }
        Returns: {
          amount: number
          claim_id: string
          created_at: string
          created_by: string | null
          credit_gl_account_id: string
          currency: string
          id: string
          journal_entry_id: string | null
          kind: string
          open_item_id: string | null
          payer_party_account_id: string
          raised_on: string
          reason: string
          received_amount: number
          recovery_no: string
          status: string
          tenant_id: string
          updated_at: string
          written_off_amount: number
        }
        SetofOptions: {
          from: "*"
          to: "ins_claim_recoveries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      is_business_dev: { Args: never; Returns: boolean }
      is_business_dev_admin: { Args: never; Returns: boolean }
      is_finance_team_member: { Args: { p_role?: string }; Returns: boolean }
      is_hr_team_member: { Args: { p_role?: string }; Returns: boolean }
      is_it_support: { Args: never; Returns: boolean }
      is_payroll_approver: { Args: never; Returns: boolean }
      is_platform_admin: { Args: never; Returns: boolean }
      is_tenant_admin: { Args: never; Returns: boolean }
      keepalive_ping: { Args: never; Returns: Json }
      link_ticket_to_problem: {
        Args: { p_problem_id: string; p_ticket_id: string }
        Returns: undefined
      }
      list_feature_flags: {
        Args: never
        Returns: {
          default_enabled: boolean
          description: string
          key: string
          overrides: Json
          tenants_off: number
          tenants_on: number
          updated_at: string
        }[]
      }
      list_impersonation_history: {
        Args: { p_limit?: number; p_offset?: number; p_tenant_id?: string }
        Returns: {
          ended_at: string
          expires_at: string
          id: string
          impersonated_user_email: string
          impersonated_user_id: string
          is_active: boolean
          platform_admin_email: string
          platform_admin_id: string
          reason: string
          started_at: string
          tenant_id: string
          tenant_name: string
          total_count: number
        }[]
      }
      list_industry_templates: {
        Args: { p_include_inactive?: boolean }
        Returns: {
          department_count: number
          description: string
          is_active: boolean
          is_default: boolean
          items: Json
          key: string
          module_count: number
          name: string
          sort_order: number
          stage_count: number
          tenants_using: number
          updated_at: string
        }[]
      }
      list_my_approval_surfaces: {
        Args: never
        Returns: {
          label: string
          pending_count: number
          route: string
          surface_key: string
        }[]
      }
      list_platform_admins: {
        Args: never
        Returns: {
          created_at: string
          email: string
          granted_at: string
          granted_by_email: string
          is_self: boolean
          last_sign_in_at: string
          mfa_enrolled: boolean
          name: string
          tenant_id: string
          tenant_name: string
          user_id: string
        }[]
      }
      list_platform_announcements: {
        Args: { p_include_past?: boolean }
        Returns: {
          body: string
          created_at: string
          created_by_email: string
          dismissals: number
          dismissible: boolean
          ends_at: string
          id: string
          is_active: boolean
          link_label: string
          link_url: string
          severity: string
          starts_at: string
          state: string
          tenant_id: string
          tenant_name: string
          title: string
        }[]
      }
      list_platform_audit_events: {
        Args: {
          p_action?: string
          p_actor_id?: string
          p_from?: string
          p_limit?: number
          p_offset?: number
          p_tenant_id?: string
          p_to?: string
        }
        Returns: {
          action: string
          actor_email: string
          actor_id: string
          after: Json
          before: Json
          created_at: string
          id: string
          mfa_verified: boolean
          reason: string
          target_id: string
          target_type: string
          tenant_id: string
          tenant_name: string
          total_count: number
        }[]
      }
      list_platform_digests: {
        Args: { p_limit?: number }
        Returns: {
          attention_count: number
          delivered_at: string | null
          delivery_error: string | null
          delivery_status: string
          generated_at: string
          generated_by: string | null
          id: string
          payload: Json
          period_end: string
          period_start: string
          recipients: string[]
          trigger: string
        }[]
        SetofOptions: {
          from: "*"
          to: "platform_digests"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      list_receipt_assignees: {
        Args: never
        Returns: {
          assigned_by_name: string
          created_at: string
          id: string
          user_id: string
          user_name: string
        }[]
      }
      lock_number_sequence: {
        Args: { p_kind: string; p_tenant_id: string }
        Returns: undefined
      }
      log_platform_event: {
        Args: {
          p_action: string
          p_after?: Json
          p_before?: Json
          p_reason?: string
          p_target_id?: string
          p_target_type?: string
          p_tenant_id?: string
        }
        Returns: string
      }
      machine_maintenance_overdue_sweep: { Args: never; Returns: number }
      mark_platform_digest_delivered: {
        Args: { p_error?: string; p_id: string; p_status: string }
        Returns: undefined
      }
      match_bank_statement_line: {
        Args: {
          p_cash_bank_transaction_id: string
          p_statement_line_id: string
        }
        Returns: {
          bank_adjustment_id: string | null
          bank_statement_line_id: string
          cash_bank_transaction_id: string | null
          commission_transfer_id: string | null
          id: string
          match_type: string
          matched_at: string
          matched_by: string | null
          settlement_id: string | null
          tenant_id: string
          transfer_side: string | null
          variance: number
        }
        SetofOptions: {
          from: "*"
          to: "bank_reconciliations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      match_bank_statement_line_to_commission_transfer: {
        Args: { p_statement_line_id: string; p_transfer_id: string }
        Returns: {
          bank_adjustment_id: string | null
          bank_statement_line_id: string
          cash_bank_transaction_id: string | null
          commission_transfer_id: string | null
          id: string
          match_type: string
          matched_at: string
          matched_by: string | null
          settlement_id: string | null
          tenant_id: string
          transfer_side: string | null
          variance: number
        }
        SetofOptions: {
          from: "*"
          to: "bank_reconciliations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      match_bank_statement_line_to_settlement: {
        Args: { p_settlement_id: string; p_statement_line_id: string }
        Returns: {
          bank_adjustment_id: string | null
          bank_statement_line_id: string
          cash_bank_transaction_id: string | null
          commission_transfer_id: string | null
          id: string
          match_type: string
          matched_at: string
          matched_by: string | null
          settlement_id: string | null
          tenant_id: string
          transfer_side: string | null
          variance: number
        }
        SetofOptions: {
          from: "*"
          to: "bank_reconciliations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      next_asset_tag: { Args: { p_tenant_id: string }; Returns: string }
      next_doc_number: {
        Args: {
          p_doc_type: string
          p_pad?: number
          p_prefix: string
          p_tenant_id: string
        }
        Returns: string
      }
      next_material_catalog_code: {
        Args: { p_tenant_id: string }
        Returns: string
      }
      next_mr_number: { Args: { p_tenant_id: string }; Returns: string }
      next_problem_number: { Args: { p_tenant_id: string }; Returns: string }
      next_ticket_number: { Args: { p_tenant_id: string }; Returns: string }
      platform_accounting_policy_version: {
        Args: { p_on: string; p_tenant_id: string }
        Returns: number
      }
      platform_acct_setting_value: {
        Args: { p_key: string; p_on: string; p_tenant_id: string }
        Returns: string
      }
      platform_admin_bypass: { Args: never; Returns: boolean }
      platform_admin_has_mfa_factor: { Args: never; Returns: boolean }
      platform_admin_mfa_gate: { Args: { p_action: string }; Returns: boolean }
      platform_apply_template_items: {
        Args: {
          p_kinds: string[]
          p_template_key: string
          p_tenant_id: string
          p_write: boolean
        }
        Returns: Json
      }
      platform_approval_required_level: {
        Args: {
          p_amount: number
          p_applies_to: string
          p_currency?: string
          p_tenant_id: string
        }
        Returns: {
          approver_role: string
          currency: string
          level: number
          stage_id: string
          threshold_amount: number
        }[]
      }
      platform_approval_user_limit: {
        Args: { p_applies_to: string; p_tenant_id: string; p_user_id: string }
        Returns: number
      }
      platform_digest_summary: { Args: { p_payload: Json }; Returns: string }
      platform_fin_backfill_bank_accounts: {
        Args: { p_tenant_id?: string }
        Returns: number
      }
      platform_fin_raise_credit_note_impl: {
        Args: {
          p_amount: number
          p_applications: Json
          p_control_role: string
          p_credit_date: string
          p_offset_gl_account_id: string
          p_party_account_id: string
          p_reason: string
          p_reference?: string
          p_tenant_id: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          credit_date: string
          credit_note_no: string
          currency: string
          fx_rate: number
          id: string
          journal_entry_id: string | null
          offset_gl_account_id: string
          party_account_id: string
          realised_result: number
          reason: string
          reference: string | null
          side: string
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_credit_notes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_fin_raise_policy_credit_note_impl: {
        Args: {
          p_amount: number
          p_applications: Json
          p_control_role: string
          p_credit_date: string
          p_offset_gl_account_id: string
          p_party_account_id: string
          p_policy_id: string
          p_reason: string
          p_reference: string
          p_tenant_id: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          credit_date: string
          credit_note_no: string
          currency: string
          fx_rate: number
          id: string
          journal_entry_id: string | null
          offset_gl_account_id: string
          party_account_id: string
          realised_result: number
          reason: string
          reference: string | null
          side: string
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_credit_notes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_fin_record_settlement_impl: {
        Args: {
          p_allocations: Json
          p_amount: number
          p_bank_account_id: string
          p_direction: string
          p_notes?: string
          p_party_account_id: string
          p_reference?: string
          p_settlement_date: string
          p_tenant_id: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          bank_account_id: string
          base_amount: number | null
          created_at: string
          created_by: string | null
          currency: string
          direction: string
          funding_transaction_id: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          party_account_id: string
          realised_result: number
          reference: string | null
          settlement_date: string
          settlement_no: string
          status: string
          subledger_only: boolean
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_settlements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_fin_void_credit_note_impl: {
        Args: {
          p_credit_note_id: string
          p_reason: string
          p_tenant_id: string
          p_void_date?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          credit_date: string
          credit_note_no: string
          currency: string
          fx_rate: number
          id: string
          journal_entry_id: string | null
          offset_gl_account_id: string
          party_account_id: string
          realised_result: number
          reason: string
          reference: string | null
          side: string
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_credit_notes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_fin_void_settlement_impl: {
        Args: {
          p_reason: string
          p_settlement_id: string
          p_tenant_id: string
          p_void_date?: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          bank_account_id: string
          base_amount: number | null
          created_at: string
          created_by: string | null
          currency: string
          direction: string
          funding_transaction_id: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          notes: string | null
          party_account_id: string
          realised_result: number
          reference: string | null
          settlement_date: string
          settlement_no: string
          status: string
          subledger_only: boolean
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fin_settlements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_fx_rate: {
        Args: { p_currency: string; p_on: string; p_tenant_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          currency: string
          entered_by: string | null
          id: string
          rate: number
          rate_date: string
          source: string
          status: string
          tenant_id: string
          updated_at: string
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fx_rates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_fx_realised_line: {
        Args: { p_description?: string; p_result: number; p_tenant_id: string }
        Returns: Json
      }
      platform_fx_revalue_impl: {
        Args: { p_as_of: string; p_tenant_id: string }
        Returns: {
          accounting_policy_version: number
          as_of: string
          detail: Json
          id: string
          journal_entry_id: string | null
          posted_at: string
          posted_by: string | null
          status: string
          tenant_id: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "fx_revaluation_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_fx_settlement: {
        Args: {
          p_amount: number
          p_currency: string
          p_on: string
          p_original_rate: number
          p_settles_debit: boolean
          p_tenant_id: string
        }
        Returns: {
          base_original: number
          base_settlement: number
          result: number
          settlement_rate: number
        }[]
      }
      platform_gl_posting_roles: { Args: never; Returns: string[] }
      platform_has_admin: { Args: never; Returns: boolean }
      platform_ins_allocate_cancellation_refund: {
        Args: { p_original: Json; p_refund: string }
        Returns: Json
      }
      platform_ins_bind_policy_legacy_impl: {
        Args: { p_policy_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_bind_policy_risk_legacy_impl: {
        Args: { p_policy_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_calculate_insurer_cancellation: {
        Args: {
          p_allocation: Json
          p_effective: string
          p_expiry: string
          p_inception: string
          p_terms: Json
        }
        Returns: Json
      }
      platform_ins_cancellation_cash_authorized: {
        Args: { p_amount: number; p_item: string; p_settlement: string }
        Returns: boolean
      }
      platform_ins_cancellation_cash_bank: {
        Args: { p_id: string; p_kind: string; p_tenant: string }
        Returns: {
          account_number: string | null
          bank_name: string | null
          created_at: string
          created_by: string | null
          currency: string
          gl_account_id: string | null
          id: string
          is_active: boolean
          kind: string
          name: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_bank_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_cancellation_cash_banks_sound: {
        Args: { p_case: string }
        Returns: boolean
      }
      platform_ins_cancellation_cash_emit: {
        Args: { p_item: string; p_request: string; p_second?: boolean }
        Returns: string
      }
      platform_ins_cancellation_cash_movements: {
        Args: { p_case: string }
        Returns: {
          amount: number
          bank_id: string
          proven_amount: number
        }[]
      }
      platform_ins_cancellation_cash_position: {
        Args: { p_bank?: string; p_case: string }
        Returns: Json
      }
      platform_ins_cancellation_cash_proven: {
        Args: { p_settlement_id: string }
        Returns: boolean
      }
      platform_ins_cancellation_cash_recognize: {
        Args: { p_adjustment: string; p_request: string }
        Returns: undefined
      }
      platform_ins_cancellation_cash_validate: {
        Args: {
          p_adjustment: string
          p_amount: number
          p_bank: string
          p_case: string
          p_date: string
          p_kind: string
          p_to_bank: string
        }
        Returns: string
      }
      platform_ins_cancellation_cash_void_authorized: {
        Args: { p_settlement: string }
        Returns: boolean
      }
      platform_ins_cancellation_context: {
        Args: { p_id: string }
        Returns: {
          accounting_mappings: Json | null
          calculation: Json
          cancellation_no: string | null
          cash_at_posting: Json | null
          charge_refunds: Json
          checked_at: string | null
          checked_by: string | null
          clearing_gl_account_id: string | null
          effective_date: string
          id: string
          insurer_terms: Json
          journal_entry_id: string | null
          manual_exception_accepted: boolean
          operation_txid: number | null
          policy_id: string
          posting_date: string | null
          prepared_at: string | null
          prepared_by: string | null
          proposed_at: string
          proposed_by: string
          reason: string
          refund_item_id: string | null
          request_key: string
          review_note: string | null
          settlement_date: string | null
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policy_cancellations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_cancellation_credit: {
        Args: { p_amount: number; p_cancellation_id: string; p_item_id: string }
        Returns: string
      }
      platform_ins_cancellation_mappings: {
        Args: { p_clearing: string; p_policy_id: string }
        Returns: Json
      }
      platform_ins_cancellation_money: {
        Args: { p_value: string }
        Returns: number
      }
      platform_ins_cancellation_percentage: {
        Args: { p_allow_100?: boolean; p_value: string }
        Returns: number
      }
      platform_ins_cancellation_review_position: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      platform_ins_cancellation_round_ratio: {
        Args: { p_denominator: number; p_numerator: number }
        Returns: number
      }
      platform_ins_cash_position_before_cancellation: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      platform_ins_claim_beneficiary_payable: {
        Args: { p_claim_id: string; p_tenant_id: string }
        Returns: {
          currency: string
          held: number
          payable: number
          total: number
        }[]
      }
      platform_ins_client_money_check: {
        Args: { p_currency?: string; p_tenant_id: string }
        Returns: {
          blocked: boolean
          currency: string
          free_money: number
          incident_id: string
        }[]
      }
      platform_ins_client_money_check_logged: { Args: never; Returns: number }
      platform_ins_client_money_free: {
        Args: { p_as_of?: string; p_currency: string; p_tenant_id: string }
        Returns: number
      }
      platform_ins_client_money_position: {
        Args: { p_as_of?: string; p_tenant_id: string }
        Returns: {
          claim_payable: number
          client_money: number
          client_refunds: number
          currency: string
          free_money: number
          insurer_payable: number
        }[]
      }
      platform_ins_commission_mode: {
        Args: { p_insurer_id: string; p_on: string; p_tenant_id: string }
        Returns: {
          agreed_ref: string
          mode: string
          source: string
          terms_id: string
        }[]
      }
      platform_ins_create_renewal_legacy_impl: {
        Args: { p_policy_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_create_renewal_pre_outcome_impl: {
        Args: { p_policy_id: string }
        Returns: {
          accounting_config_snapshot: Json | null
          agent_id: string | null
          bound_at: string | null
          bound_by: string | null
          branch_id: string | null
          client_id: string
          commission_amount: number | null
          commission_rate_pct: number
          commission_recognition_override: string | null
          created_at: string
          created_by: string | null
          currency: string
          expiry_date: string
          gross_premium: number
          id: string
          import_batch_id: string | null
          inception_date: string
          insurer_id: string
          journal_entry_id: string | null
          migrated_at: string | null
          net_premium_to_insurer: number | null
          notes: string | null
          policy_no: string
          product_line_id: string
          renewal_of_id: string | null
          risk_description: string | null
          status: string
          statutory_charges_ack: Json | null
          sum_insured: number
          tenant_id: string
          transaction_type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ins_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_cxl_before_match_settlement: {
        Args: { p_settlement_id: string; p_statement_line_id: string }
        Returns: {
          bank_adjustment_id: string | null
          bank_statement_line_id: string
          cash_bank_transaction_id: string | null
          commission_transfer_id: string | null
          id: string
          match_type: string
          matched_at: string
          matched_by: string | null
          settlement_id: string | null
          tenant_id: string
          transfer_side: string | null
          variance: number
        }
        SetofOptions: {
          from: "*"
          to: "bank_reconciliations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_cxl_before_unmatch: {
        Args: { p_reconciliation_id: string }
        Returns: undefined
      }
      platform_ins_endorsement_money: {
        Args: { p_value: string }
        Returns: number
      }
      platform_ins_escalate_missed_reconciliations: {
        Args: { p_as_of?: string; p_tenant_id: string }
        Returns: {
          bank_account_id: string
          bank_name: string
          escalated: boolean
          incident_id: string
          missed_days: number
        }[]
      }
      platform_ins_escalate_reconciliations_logged: {
        Args: never
        Returns: number
      }
      platform_ins_import_allocate: {
        Args: { p_shares: Json; p_total: number }
        Returns: {
          amount: number
          insurer_id: string
        }[]
      }
      platform_ins_import_date: { Args: { p_text: string }; Returns: string }
      platform_ins_import_err: {
        Args: { p_code: string; p_message: string }
        Returns: Json
      }
      platform_ins_import_num: { Args: { p_text: string }; Returns: number }
      platform_ins_line_needs_certificate: {
        Args: { p_line_id: string; p_tenant_id: string }
        Returns: boolean
      }
      platform_ins_policy_cash_legacy_totals: {
        Args: { p_policy_id: string }
        Returns: Json
      }
      platform_ins_policy_cash_legacy_validate: {
        Args: {
          p_amount: number
          p_bank_id: string
          p_date: string
          p_kind: string
          p_policy_id: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          base_amount: number | null
          control_role: string
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          document_date: string
          document_no: string
          due_date: string | null
          fx_rate: number
          id: string
          journal_entry_id: string | null
          party_account_id: string
          side: string
          source_id: string | null
          source_type: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_open_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_policy_reversal_legacy_context: {
        Args: { p_in_progress?: boolean; p_policy_id: string }
        Returns: Json
      }
      platform_ins_raise_shortage: {
        Args: {
          p_actor: string
          p_currency: string
          p_detail?: Json
          p_shortage: number
          p_tenant_id: string
        }
        Returns: {
          bank_account_id: string | null
          created_at: string
          currency: string
          detail: Json
          detected_automatically: boolean
          detected_by: string | null
          detected_on: string
          id: string
          incident_no: string | null
          kind: string
          release_note: string | null
          released_at: string | null
          released_by: string | null
          shortage: number
          status: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fin_client_money_incidents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_ins_reconciliation_streak: {
        Args: {
          p_as_of?: string
          p_bank_account_id: string
          p_tenant_id: string
        }
        Returns: number
      }
      platform_ins_refund_required_level:
        | {
            Args: { p_amount: number; p_tenant_id: string }
            Returns: {
              approver_role: string
              level: number
              stage_id: string
              threshold_amount: number
            }[]
          }
        | {
            Args: { p_amount: number; p_currency: string; p_tenant_id: string }
            Returns: {
              approver_role: string
              currency: string
              level: number
              stage_id: string
              threshold_amount: number
            }[]
          }
      platform_ins_refund_user_limit: {
        Args: { p_tenant_id: string; p_user_id: string }
        Returns: number
      }
      platform_ins_transfer_before_cancellation_impl: {
        Args: {
          p_entry_ids?: string[]
          p_from_bank_account_id: string
          p_notes?: string
          p_to_bank_account_id: string
          p_transfer_date: string
        }
        Returns: {
          accounting_policy_version: number
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          from_bank_account_id: string
          id: string
          journal_entry_id: string | null
          notes: string | null
          status: string
          tenant_id: string
          to_bank_account_id: string
          transfer_date: string
          transfer_no: string
          void_journal_entry_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "ins_commission_transfers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_job_runs_prune: { Args: never; Returns: number }
      platform_manual_journal_chain_state: {
        Args: { p_journal_id: string; p_tenant_id: string }
        Returns: {
          approved_levels: number
          complete: boolean
          gap_levels: number
          next_level: number
          next_role: string
          next_stage_id: string
          required_level: number
        }[]
      }
      platform_module_activity: {
        Args: { p_days?: number }
        Returns: {
          events: number
          events_prev: number
          first_event_at: string
          last_event_at: string
          module: string
          tenant_id: string
        }[]
      }
      platform_module_activity_raw: {
        Args: { p_days?: number }
        Returns: {
          events: number
          events_prev: number
          first_event_at: string
          last_event_at: string
          module: string
          table_name: string
          tenant_id: string
        }[]
      }
      platform_module_activity_scan: {
        Args: { p_days?: number }
        Returns: {
          events: number
          events_prev: number
          first_event_at: string
          last_event_at: string
          module: string
          table_name: string
          tenant_id: string
        }[]
      }
      platform_onboarding_status_all: {
        Args: never
        Returns: {
          admin_invited_at: string
          admin_joined_at: string
          contact_email: string
          created_at: string
          days_in_stage: number
          first_activity_at: string
          is_internal: boolean
          last_activity_at: string
          member_count: number
          modules_enabled_at: string
          name: string
          next_step: string
          plan: string
          stage: number
          stage_key: string
          stage_reached_at: string
          stalled: boolean
          status: string
          subscription_status: string
          team_invited_at: string
          tenant_id: string
          trial_ends_at: string
        }[]
      }
      platform_operator_digest_payload: {
        Args: { p_period_end: string; p_period_start: string }
        Returns: Json
      }
      platform_record_job_run: {
        Args: {
          p_affected: number
          p_detail?: string
          p_job: string
          p_status: string
          p_tenant_id: string
        }
        Returns: undefined
      }
      platform_reg_number: {
        Args: {
          p_class?: string
          p_key: string
          p_on: string
          p_tenant_id: string
        }
        Returns: number
      }
      platform_reg_resolve: {
        Args: {
          p_class?: string
          p_key: string
          p_on: string
          p_tenant_id: string
        }
        Returns: {
          applies_to: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          id: string
          parameter_key: string
          retired_reason: string | null
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          value_num: number | null
          value_text: string | null
        }
        SetofOptions: {
          from: "*"
          to: "regulatory_parameters"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      platform_request_role: { Args: never; Returns: string }
      platform_run_operator_digest: {
        Args: { p_trigger?: string }
        Returns: string
      }
      platform_run_operator_digest_logged: { Args: never; Returns: string }
      platform_seed_workflow_from_template: {
        Args: {
          p_applies_to?: string
          p_template_key: string
          p_tenant_id: string
        }
        Returns: number
      }
      platform_session_is_mfa: { Args: never; Returns: boolean }
      platform_user_holds_role: {
        Args: { p_role: string; p_tenant_id: string; p_user_id: string }
        Returns: boolean
      }
      platform_users_directory: {
        Args: {
          p_kind?: string
          p_limit?: number
          p_module?: string
          p_offset?: number
          p_quiet_days?: number
          p_search?: string
          p_tenant_id?: string
        }
        Returns: {
          created_at: string
          email: string
          finance_role: string
          is_company_admin: boolean
          is_platform_admin: boolean
          last_sign_in_at: string
          mfa_enrolled: boolean
          modules: Json
          name: string
          role_title: string
          tenant_id: string
          tenant_name: string
          tenant_status: string
          total_count: number
          user_id: string
        }[]
      }
      post_journal_entry: {
        Args: {
          p_description: string
          p_entry_date: string
          p_lines: Json
          p_source_id: string
          p_source_type: string
          p_tenant_id: string
        }
        Returns: {
          accounting_policy_version: number
          created_at: string
          description: string | null
          entry_date: string
          id: string
          posted_by: string | null
          source_id: string | null
          source_type: string
          status: string
          tenant_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "journal_entries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      preview_bank_statement_import: {
        Args: { p_bank_account: string; p_lines: Json }
        Returns: {
          already_imported: boolean
          line_no: number
        }[]
      }
      record_approval_decision: {
        Args: {
          p_acting_on_behalf_of?: string
          p_comment?: string
          p_decision: string
          p_request_id: string
          p_selected_offer_id?: string
        }
        Returns: {
          out_purchase_order_id: string
          out_request_id: string
          out_stage_id: string
          out_status: string
        }[]
      }
      record_employee_compensation: {
        Args: {
          p_basic_salary: number
          p_contract_reference?: string
          p_effective_date: string
          p_employee_id: string
          p_note?: string
        }
        Returns: {
          basic_salary: number
          contract_reference: string | null
          created_at: string
          created_by: string
          currency: string
          effective_date: string
          employee_id: string
          id: string
          note: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hr_employee_compensation"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_goods_issue: {
        Args: {
          p_approved_by_name: string
          p_items: Json
          p_project_label: string
          p_received_by_name: string
          p_voucher_no: string
          p_warehouse_id: string
        }
        Returns: {
          approved_by_name: string | null
          created_at: string
          id: string
          issue_date: string
          project_label: string | null
          received_by_name: string | null
          tenant_id: string
          voucher_no: string | null
          warehouse_id: string
          warehouse_officer_id: string
        }
        SetofOptions: {
          from: "*"
          to: "goods_issues"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_invoice_approval_decision: {
        Args: {
          p_acting_on_behalf_of?: string
          p_comment?: string
          p_decision: string
          p_invoice_request_id: string
        }
        Returns: {
          out_invoice_request_id: string
          out_stage_id: string
          out_status: string
        }[]
      }
      record_line_item_receipt:
        | {
            Args: {
              p_line_item_id: string
              p_note?: string
              p_received_qty: number
            }
            Returns: {
              approved_at: string | null
              approved_by: string | null
              id: string
              line_item_id: string
              note: string | null
              received_at: string
              received_by: string
              received_qty: number
              voucher_no: string | null
              warehouse_id: string | null
            }
            SetofOptions: {
              from: "*"
              to: "line_item_receipts"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: {
              p_line_item_id: string
              p_note?: string
              p_received_qty: number
              p_voucher_no?: string
              p_warehouse_id: string
            }
            Returns: {
              approved_at: string | null
              approved_by: string | null
              id: string
              line_item_id: string
              note: string | null
              received_at: string
              received_by: string
              received_qty: number
              voucher_no: string | null
              warehouse_id: string | null
            }
            SetofOptions: {
              from: "*"
              to: "line_item_receipts"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      record_po_pdf: {
        Args: { p_purchase_order_id: string; p_storage_path: string }
        Returns: undefined
      }
      record_ticket_approval: {
        Args: { p_decision: string; p_notes?: string; p_ticket_id: string }
        Returns: {
          approval_notes: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          assignee_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          department_id: string
          description: string
          id: string
          priority: string
          requester_id: string
          requires_approval: boolean
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "it_tickets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reg_approve_parameter: {
        Args: { p_id: string }
        Returns: {
          applies_to: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          id: string
          parameter_key: string
          retired_reason: string | null
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          value_num: number | null
          value_text: string | null
        }
        SetofOptions: {
          from: "*"
          to: "regulatory_parameters"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reg_assign_approver: {
        Args: {
          p_effective_from?: string
          p_effective_to?: string
          p_responsibility: string
          p_scope: string
          p_scope_value: string
          p_user_id: string
        }
        Returns: {
          assigned_at: string
          assigned_by: string
          effective_from: string
          effective_to: string | null
          id: string
          responsibility: string
          scope: string
          scope_value: string
          tenant_id: string
          user_id: string
          withdrawn_at: string | null
          withdrawn_by: string | null
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "regulatory_approval_assignments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reg_end_parameter: {
        Args: { p_effective_to: string; p_id: string }
        Returns: {
          applies_to: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          id: string
          parameter_key: string
          retired_reason: string | null
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          value_num: number | null
          value_text: string | null
        }
        SetofOptions: {
          from: "*"
          to: "regulatory_parameters"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reg_get_parameter: {
        Args: { p_class?: string; p_key: string; p_on?: string }
        Returns: {
          applies_to: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          id: string
          parameter_key: string
          retired_reason: string | null
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          value_num: number | null
          value_text: string | null
        }
        SetofOptions: {
          from: "*"
          to: "regulatory_parameters"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reg_retire_parameter: {
        Args: { p_id: string; p_reason: string }
        Returns: {
          applies_to: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          effective_from: string
          effective_to: string | null
          id: string
          parameter_key: string
          retired_reason: string | null
          source_ref: string
          status: string
          tenant_id: string
          updated_at: string
          value_num: number | null
          value_text: string | null
        }
        SetofOptions: {
          from: "*"
          to: "regulatory_parameters"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reg_withdraw_approver: {
        Args: { p_assignment_id: string; p_reason: string }
        Returns: {
          assigned_at: string
          assigned_by: string
          effective_from: string
          effective_to: string | null
          id: string
          responsibility: string
          scope: string
          scope_value: string
          tenant_id: string
          user_id: string
          withdrawn_at: string | null
          withdrawn_by: string | null
          withdrawn_reason: string | null
        }
        SetofOptions: {
          from: "*"
          to: "regulatory_approval_assignments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reject_all_material_request_items: {
        Args: { p_batch_id: string; p_message: string }
        Returns: {
          batch_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          description_en: string | null
          description_fr: string | null
          description_tr: string | null
          external_material_group_id: string | null
          id: string
          material_catalog_id: string | null
          material_group_id: string | null
          material_type_id: string | null
          name: string
          old_material_code: string | null
          rejection_message: string | null
          status: string
          tenant_id: string
          unit: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "material_request_items"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      reject_bank_adjustment: {
        Args: { p_adjustment_id: string; p_reason: string }
        Returns: {
          amount: number
          approval_mode: string | null
          bank_account: string
          bank_statement_line_id: string
          counter_account_id: string
          created_at: string
          created_by: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          direction: string
          id: string
          journal_entry_id: string | null
          kind: string
          reason: string
          rejection_reason: string | null
          reversal_journal_entry_id: string | null
          reversal_reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          reverses_adjustment_id: string | null
          reworked_from: string | null
          self_approved: boolean
          statement_date: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "bank_adjustments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reject_material_request_item: {
        Args: { p_item_id: string; p_message: string }
        Returns: {
          batch_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          description_en: string | null
          description_fr: string | null
          description_tr: string | null
          external_material_group_id: string | null
          id: string
          material_catalog_id: string | null
          material_group_id: string | null
          material_type_id: string | null
          name: string
          old_material_code: string | null
          rejection_message: string | null
          status: string
          tenant_id: string
          unit: string | null
        }
        SetofOptions: {
          from: "*"
          to: "material_request_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reject_payroll_run: {
        Args: { p_reason: string; p_run_id: string }
        Returns: {
          amount_disbursed: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_user_id: string | null
          id: string
          impersonation_session_id: string | null
          period: string
          prepared_by: string
          rejected_at: string | null
          rejected_by: string | null
          rejection_reason: string | null
          status: string
          submitted_at: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hr_payroll_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      remove_finance_role: { Args: { p_user_id: string }; Returns: undefined }
      remove_group_member: {
        Args: { p_group_id: string; p_user_id: string }
        Returns: undefined
      }
      remove_staff_module: {
        Args: { p_module: string; p_user_id: string }
        Returns: undefined
      }
      remove_support_team_member: {
        Args: { p_team_id: string; p_user_id: string }
        Returns: undefined
      }
      request_bank_adjustment_reversal: {
        Args: { p_adjustment_id: string; p_reason: string }
        Returns: {
          amount: number
          approval_mode: string | null
          bank_account: string
          bank_statement_line_id: string
          counter_account_id: string
          created_at: string
          created_by: string
          currency: string
          decided_at: string | null
          decided_by: string | null
          direction: string
          id: string
          journal_entry_id: string | null
          kind: string
          reason: string
          rejection_reason: string | null
          reversal_journal_entry_id: string | null
          reversal_reason: string | null
          reversed_at: string | null
          reversed_by: string | null
          reverses_adjustment_id: string | null
          reworked_from: string | null
          self_approved: boolean
          statement_date: string
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "bank_adjustments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_platform_admin: {
        Args: { p_action?: string }
        Returns: undefined
      }
      resolve_or_create_vendor_account: {
        Args: { p_tenant_id: string; p_vendor_name: string }
        Returns: string
      }
      return_asset: {
        Args: { p_assignment_id: string; p_notes?: string }
        Returns: {
          asset_id: string
          assigned_at: string
          assigned_by: string | null
          assigned_to: string
          id: string
          notes: string | null
          returned_at: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "asset_assignments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      revise_payroll_run: {
        Args: { p_run_id: string }
        Returns: {
          amount_disbursed: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_user_id: string | null
          id: string
          impersonation_session_id: string | null
          period: string
          prepared_by: string
          rejected_at: string | null
          rejected_by: string | null
          rejection_reason: string | null
          status: string
          submitted_at: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hr_payroll_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      revoke_hr_team_member: { Args: { p_user_id: string }; Returns: undefined }
      revoke_invitation: {
        Args: { p_invitation_id: string }
        Returns: undefined
      }
      revoke_receipt_access: { Args: { p_user_id: string }; Returns: undefined }
      run_operator_digest_now: { Args: never; Returns: Json }
      save_feature_flag: {
        Args: {
          p_default_enabled: boolean
          p_description: string
          p_key: string
        }
        Returns: undefined
      }
      save_industry_template: {
        Args: {
          p_description: string
          p_is_active?: boolean
          p_items: Json
          p_key: string
          p_name: string
          p_sort_order?: number
        }
        Returns: Json
      }
      save_platform_announcement: {
        Args: {
          p_body: string
          p_dismissible?: boolean
          p_ends_at?: string
          p_id: string
          p_is_active?: boolean
          p_link_label?: string
          p_link_url?: string
          p_severity?: string
          p_starts_at?: string
          p_tenant_id?: string
          p_title: string
        }
        Returns: string
      }
      seed_default_chart_of_accounts: { Args: never; Returns: undefined }
      seed_statutory_rate_table: {
        Args: { p_effective_date?: string }
        Returns: undefined
      }
      seed_tenant_defaults: {
        Args: { p_industry_template: string; p_tenant_id: string }
        Returns: undefined
      }
      set_default_industry_template: {
        Args: { p_key: string }
        Returns: undefined
      }
      set_finance_role: {
        Args: { p_role: string; p_user_id: string }
        Returns: {
          created_at: string
          id: string
          role: string
          tenant_id: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "finance_team_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_member_access: {
        Args: { p_finance_role: string; p_modules: Json; p_user_id: string }
        Returns: {
          email: string
          finance_role: string
          is_company_admin: boolean
          modules: Json
          name: string
          role_title: string
          user_id: string
        }[]
      }
      set_payroll_approver_active: {
        Args: { p_is_active: boolean; p_user_id: string }
        Returns: {
          created_at: string
          id: string
          is_active: boolean
          role: string
          tenant_id: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "payroll_approvers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_platform_admin: {
        Args: { p_enabled: boolean; p_reason?: string; p_user_id: string }
        Returns: {
          created_at: string
          department_id: string | null
          email: string
          id: string
          is_company_admin: boolean
          is_platform_admin: boolean
          name: string
          role_title: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "app_users"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_staff_module_role: {
        Args: { p_module: string; p_role: string; p_user_id: string }
        Returns: {
          created_at: string
          id: string
          module: string
          role: string
          tenant_id: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "staff_roles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_tenant_feature_flag: {
        Args: {
          p_enabled: boolean
          p_key: string
          p_note?: string
          p_tenant_id: string
        }
        Returns: undefined
      }
      set_tenant_modules: {
        Args: { p_modules: string[]; p_tenant_id: string }
        Returns: string[]
      }
      set_tenant_read_only: {
        Args: { p_read_only: boolean; p_reason?: string; p_tenant_id: string }
        Returns: {
          address: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          country: string
          created_at: string
          created_by: string | null
          id: string
          industry_template: string
          ins_opening_accepted_at: string | null
          ins_opening_posted_at: string | null
          ins_opening_reopen_reason: string | null
          ins_opening_reopened_at: string | null
          name: string
          plan: string
          read_only: boolean
          read_only_reason: string | null
          read_only_since: string | null
          renews_at: string | null
          seat_limit: number | null
          status: string
          status_changed_at: string | null
          subscription_status: string
          tax_id: string | null
          trial_ends_at: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "tenants"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_tenant_status:
        | {
            Args: { p_status: string; p_tenant_id: string }
            Returns: {
              address: string | null
              contact_email: string | null
              contact_name: string | null
              contact_phone: string | null
              country: string
              created_at: string
              created_by: string | null
              id: string
              industry_template: string
              ins_opening_accepted_at: string | null
              ins_opening_posted_at: string | null
              ins_opening_reopen_reason: string | null
              ins_opening_reopened_at: string | null
              name: string
              plan: string
              read_only: boolean
              read_only_reason: string | null
              read_only_since: string | null
              renews_at: string | null
              seat_limit: number | null
              status: string
              status_changed_at: string | null
              subscription_status: string
              tax_id: string | null
              trial_ends_at: string | null
              updated_at: string
            }
            SetofOptions: {
              from: "*"
              to: "tenants"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { p_reason: string; p_status: string; p_tenant_id: string }
            Returns: {
              address: string | null
              contact_email: string | null
              contact_name: string | null
              contact_phone: string | null
              country: string
              created_at: string
              created_by: string | null
              id: string
              industry_template: string
              ins_opening_accepted_at: string | null
              ins_opening_posted_at: string | null
              ins_opening_reopen_reason: string | null
              ins_opening_reopened_at: string | null
              name: string
              plan: string
              read_only: boolean
              read_only_reason: string | null
              read_only_since: string | null
              renews_at: string | null
              seat_limit: number | null
              status: string
              status_changed_at: string | null
              subscription_status: string
              tax_id: string | null
              trial_ends_at: string | null
              updated_at: string
            }
            SetofOptions: {
              from: "*"
              to: "tenants"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      share_purchase_order: {
        Args: { p_purchase_order_id: string }
        Returns: {
          amount: number
          completed_at: string | null
          currency: string
          delivered_at: string | null
          generated_at: string
          generated_by: string
          id: string
          initial_po_number: string | null
          payment_conditions: string | null
          pdf_generated_at: string | null
          pdf_storage_path: string | null
          po_number: string
          project_sap_no: string | null
          request_id: string
          shared_with_supplier: boolean
          terms_of_delivery: string | null
          vendor_account_id: string | null
          vendor_name: string
        }
        SetofOptions: {
          from: "*"
          to: "purchase_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      start_impersonation:
        | {
            Args: { p_tenant_id: string }
            Returns: {
              ended_at: string | null
              expires_at: string | null
              id: string
              impersonated_user_id: string | null
              platform_admin_id: string
              reason: string | null
              started_at: string
              tenant_id: string
            }
            SetofOptions: {
              from: "*"
              to: "impersonation_sessions"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { p_reason: string; p_tenant_id: string }
            Returns: {
              ended_at: string | null
              expires_at: string | null
              id: string
              impersonated_user_id: string | null
              platform_admin_id: string
              reason: string | null
              started_at: string
              tenant_id: string
            }
            SetofOptions: {
              from: "*"
              to: "impersonation_sessions"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { p_reason: string; p_tenant_id: string; p_user_id: string }
            Returns: {
              ended_at: string | null
              expires_at: string | null
              id: string
              impersonated_user_id: string | null
              platform_admin_id: string
              reason: string | null
              started_at: string
              tenant_id: string
            }
            SetofOptions: {
              from: "*"
              to: "impersonation_sessions"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      submit_contract_for_approval: {
        Args: { p_contract_id: string }
        Returns: {
          contract_no: string
          created_at: string
          created_by: string | null
          currency: string
          end_date: string | null
          id: string
          party_name: string
          start_date: string | null
          status: string
          tenant_id: string
          title: string
          type_id: string | null
          updated_at: string
          value: number | null
        }
        SetofOptions: {
          from: "*"
          to: "law_contracts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_offers_for_approval: {
        Args: { p_request_id: string }
        Returns: {
          cost_center_id: string | null
          created_at: string
          current_stage_id: string | null
          delivery_date: string | null
          department_id: string
          id: string
          item_description: string
          mr_number: string
          organization_id: string | null
          quantity: number
          replaces_request_id: string | null
          requester_id: string
          status: string
          subcontractor: string | null
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_payroll_run: {
        Args: { p_run_id: string }
        Returns: {
          amount_disbursed: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          effective_user_id: string | null
          id: string
          impersonation_session_id: string | null
          period: string
          prepared_by: string
          rejected_at: string | null
          rejected_by: string | null
          rejection_reason: string | null
          status: string
          submitted_at: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hr_payroll_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_pmo_project_for_approval: {
        Args: { p_project_id: string }
        Returns: {
          budget: number | null
          category_id: string | null
          client_name: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          end_date: string | null
          id: string
          manager_id: string | null
          name: string
          project_no: string
          start_date: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "pmo_projects"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_request_with_line_items: {
        Args: {
          p_cost_center_id: string
          p_delivery_date: string
          p_item_description: string
          p_line_items: Json
          p_quantity: number
          p_subcontractor: string
        }
        Returns: string
      }
      supplier_invoice_outstanding: {
        Args: { p_invoice_id: string }
        Returns: number
      }
      supplier_invoice_payable_now: {
        Args: { p_invoice_id: string }
        Returns: number
      }
      supplier_invoice_receipt_cap: {
        Args: { p_invoice_id: string }
        Returns: number
      }
      sustainability_cert_expiry_sweep: { Args: never; Returns: number }
      sustainability_cert_expiry_sweep_impl: { Args: never; Returns: number }
      transition_filing: {
        Args: { p_filing_id: string; p_note?: string; p_status: string }
        Returns: {
          created_at: string
          created_by: string | null
          due_date: string | null
          filing_date: string | null
          filing_type: string | null
          id: string
          reference_no: string | null
          status: string
          tenant_id: string
          title: string
        }
        SetofOptions: {
          from: "*"
          to: "law_regulatory_filings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      transition_maintenance_request: {
        Args: {
          p_actual_cost?: number
          p_note?: string
          p_request_id: string
          p_status: string
        }
        Returns: {
          actual_cost: number | null
          assigned_to: string | null
          completed_date: string | null
          created_at: string
          description: string
          id: string
          machine_id: string
          overdue_notified_at: string | null
          requested_by: string | null
          scheduled_date: string | null
          status: string
          tenant_id: string
          type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "maintenance_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      transition_tender: {
        Args: {
          p_note?: string
          p_ref?: string
          p_status: string
          p_tender_id: string
        }
        Returns: {
          client_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          estimated_value: number | null
          id: string
          portal_url: string | null
          status: string
          submission_deadline: string | null
          tenant_id: string
          tender_no: string | null
          title: string
          type_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "bd_tenders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      try_complete_po: {
        Args: { p_purchase_order_id: string }
        Returns: undefined
      }
      unlink_ticket_from_problem: {
        Args: { p_problem_id: string; p_ticket_id: string }
        Returns: undefined
      }
      unmatch_bank_reconciliation: {
        Args: { p_reconciliation_id: string }
        Returns: undefined
      }
      update_app_user: {
        Args: {
          p_department_id?: string
          p_is_platform_admin?: boolean
          p_role_title?: string
          p_user_id: string
        }
        Returns: {
          created_at: string
          department_id: string | null
          email: string
          id: string
          is_company_admin: boolean
          is_platform_admin: boolean
          name: string
          role_title: string | null
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "app_users"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_asset: {
        Args: {
          p_asset_id: string
          p_category?: string
          p_name?: string
          p_notes?: string
          p_purchase_cost?: number
          p_serial_number?: string
          p_status?: string
          p_vendor?: string
        }
        Returns: {
          asset_tag: string | null
          category: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          purchase_cost: number | null
          purchase_date: string | null
          serial_number: string | null
          status: string
          tenant_id: string
          type: string
          updated_at: string
          vendor: string | null
        }
        SetofOptions: {
          from: "*"
          to: "assets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_faq: {
        Args: {
          p_answer?: string
          p_category?: string
          p_faq_id: string
          p_is_published?: boolean
          p_question?: string
          p_sort_order?: number
        }
        Returns: {
          answer: string
          category: string | null
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "faqs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_kb_article: {
        Args: {
          p_article_id: string
          p_category?: string
          p_content?: string
          p_is_published?: boolean
          p_title?: string
        }
        Returns: {
          category: string | null
          content: string
          created_at: string
          created_by: string | null
          id: string
          is_published: boolean
          tenant_id: string
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "kb_articles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_license: {
        Args: {
          p_expiry_date?: string
          p_license_id: string
          p_license_key?: string
          p_notes?: string
          p_seats_total?: number
          p_vendor?: string
        }
        Returns: {
          asset_id: string
          created_at: string
          expiry_date: string | null
          id: string
          license_key: string | null
          notes: string | null
          seats_total: number
          tenant_id: string
          updated_at: string
          vendor: string | null
        }
        SetofOptions: {
          from: "*"
          to: "licenses"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_payroll_item: {
        Args: {
          p_allowances: number
          p_deductions: number
          p_item_id: string
          p_note?: string
        }
        Returns: {
          allowances: number
          basic_salary: number
          deductions: number
          employee_id: string
          id: string
          net_pay: number | null
          note: string | null
          nssf_employee: number
          nssf_employer: number
          paye_amount: number
          payroll_run_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hr_payroll_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_priority_level: {
        Args: { p_code: string; p_color?: string; p_label?: string }
        Returns: {
          code: string
          color: string
          id: string
          label: string
          sort_order: number
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "priority_levels"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_problem: {
        Args: {
          p_assigned_to?: string
          p_description?: string
          p_problem_id: string
          p_root_cause?: string
          p_status?: string
          p_title?: string
        }
        Returns: {
          assigned_to: string | null
          category: string | null
          closed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          priority: string
          problem_number: string | null
          resolved_at: string | null
          root_cause: string | null
          status: string
          tenant_id: string
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "problems"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_support_team: {
        Args: {
          p_description?: string
          p_id: string
          p_is_active?: boolean
          p_name?: string
        }
        Returns: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "support_teams"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_tenant_profile: {
        Args: { p_patch: Json; p_tenant_id: string }
        Returns: {
          address: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          country: string
          created_at: string
          created_by: string | null
          id: string
          industry_template: string
          ins_opening_accepted_at: string | null
          ins_opening_posted_at: string | null
          ins_opening_reopen_reason: string | null
          ins_opening_reopened_at: string | null
          name: string
          plan: string
          read_only: boolean
          read_only_reason: string | null
          read_only_since: string | null
          renews_at: string | null
          seat_limit: number | null
          status: string
          status_changed_at: string | null
          subscription_status: string
          tax_id: string | null
          trial_ends_at: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "tenants"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_ticket_category: {
        Args: { p_id: string; p_is_active?: boolean; p_name?: string }
        Returns: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          tenant_id: string
        }
        SetofOptions: {
          from: "*"
          to: "ticket_categories"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_ticket_status: {
        Args: {
          p_resolution_notes?: string
          p_status: string
          p_ticket_id: string
        }
        Returns: {
          approval_notes: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          assignee_id: string | null
          category: string
          closed_at: string | null
          created_at: string
          department_id: string
          description: string
          id: string
          priority: string
          requester_id: string
          requires_approval: boolean
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          subject: string
          tenant_id: string
          ticket_number: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "it_tickets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_workflow_stage_approver_role: {
        Args: { p_approver_role: string; p_stage_id: string }
        Returns: undefined
      }
      update_workflow_stage_threshold: {
        Args: { p_stage_id: string; p_threshold_amount: number }
        Returns: undefined
      }
      upsert_sla_policy: {
        Args: {
          p_description?: string
          p_priority: string
          p_target_hours: number
        }
        Returns: {
          description: string | null
          id: string
          priority: string
          target_hours: number
          tenant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "sla_policies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      void_journal_entry: {
        Args: { p_entry_id: string; p_reason: string }
        Returns: {
          accounting_policy_version: number
          created_at: string
          description: string | null
          entry_date: string
          id: string
          posted_by: string | null
          source_id: string | null
          source_type: string
          status: string
          tenant_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "journal_entries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

