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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      access_control: {
        Row: {
          access_count: number
          created_at: string
          email: string
          id: string
          is_blocked: boolean
          last_access: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_count?: number
          created_at?: string
          email: string
          id?: string
          is_blocked?: boolean
          last_access?: string | null
          updated_at?: string
        }
        Update: {
          access_count?: number
          created_at?: string
          email?: string
          id?: string
          is_blocked?: boolean
          last_access?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      admin_emails: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      allowed_domains: {
        Row: {
          created_at: string
          domain: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          id?: string
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
        }
        Relationships: []
      }
      allowed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      class_counts: {
        Row: {
          cidade: string
          created_at: string
          curso: string
          id: string
          qtd_turmas: number
          turno: string
        }
        ComputedFields: never
        Insert: {
          cidade: string
          created_at?: string
          curso: string
          id?: string
          qtd_turmas?: number
          turno: string
        }
        Update: {
          cidade?: string
          created_at?: string
          curso?: string
          id?: string
          qtd_turmas?: number
          turno?: string
        }
        Relationships: []
      }
      courses: {
        Row: {
          cidade: string
          created_at: string | null
          curso_serie: string
          id: string
          nome_disciplina: string
          turno: string
        }
        ComputedFields: never
        Insert: {
          cidade: string
          created_at?: string | null
          curso_serie: string
          id?: string
          nome_disciplina: string
          turno: string
        }
        Update: {
          cidade?: string
          created_at?: string | null
          curso_serie?: string
          id?: string
          nome_disciplina?: string
          turno?: string
        }
        Relationships: []
      }
      dashboard_data: {
        Row: {
          cidade: string
          confirmado: number
          created_at: string
          curso: string
          enturmado: number
          id: string
          ies: string
          modalidade: string | null
          pendente: number
          semestre: number
          turno: string
          unidade: string | null
        }
        ComputedFields: never
        Insert: {
          cidade: string
          confirmado?: number
          created_at?: string
          curso?: string
          enturmado?: number
          id?: string
          ies?: string
          modalidade?: string | null
          pendente?: number
          semestre?: number
          turno: string
          unidade?: string | null
        }
        Update: {
          cidade?: string
          confirmado?: number
          created_at?: string
          curso?: string
          enturmado?: number
          id?: string
          ies?: string
          modalidade?: string | null
          pendente?: number
          semestre?: number
          turno?: string
          unidade?: string | null
        }
        Relationships: []
      }
      drive_folder_mappings: {
        Row: {
          created_at: string
          created_by_email: string
          drive_folder_id: string
          drive_folder_name: string
          id: string
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_email: string
          drive_folder_id: string
          drive_folder_name: string
          id?: string
          unit_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by_email?: string
          drive_folder_id?: string
          drive_folder_name?: string
          id?: string
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "drive_folder_mappings_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      feedbacks: {
        Row: {
          created_at: string
          email: string
          id: string
          mensagem: string
          nome: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          mensagem: string
          nome?: string | null
          tipo?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          mensagem?: string
          nome?: string | null
          tipo?: string
        }
        Relationships: []
      }
      login_attempts_log: {
        Row: {
          created_at: string
          email: string
          id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          reason?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      room_counts: {
        Row: {
          cidade: string
          created_at: string
          id: string
          total_salas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cidade: string
          created_at?: string
          id?: string
          total_salas?: number
          updated_at?: string
        }
        Update: {
          cidade?: string
          created_at?: string
          id?: string
          total_salas?: number
          updated_at?: string
        }
        Relationships: []
      }
      room_usage: {
        Row: {
          cidade: string
          created_at: string
          id: string
          salas_usadas: number
          turno: string
        }
        ComputedFields: never
        Insert: {
          cidade: string
          created_at?: string
          id?: string
          salas_usadas?: number
          turno: string
        }
        Update: {
          cidade?: string
          created_at?: string
          id?: string
          salas_usadas?: number
          turno?: string
        }
        Relationships: []
      }
      unit_audit_log: {
        Row: {
          alterado_por: string
          campo: string
          cidade: string | null
          codigo: string | null
          created_at: string
          id: string
          unit_id: string
          valor_antigo: string | null
          valor_novo: string | null
        }
        ComputedFields: never
        Insert: {
          alterado_por: string
          campo: string
          cidade?: string | null
          codigo?: string | null
          created_at?: string
          id?: string
          unit_id: string
          valor_antigo?: string | null
          valor_novo?: string | null
        }
        Update: {
          alterado_por?: string
          campo?: string
          cidade?: string | null
          codigo?: string | null
          created_at?: string
          id?: string
          unit_id?: string
          valor_antigo?: string | null
          valor_novo?: string | null
        }
        Relationships: []
      }
      unit_changes: {
        Row: {
          campo_alterado: string
          cidade: string
          created_at: string
          id: string
          valor_novo: string | null
        }
        ComputedFields: never
        Insert: {
          campo_alterado: string
          cidade: string
          created_at?: string
          id?: string
          valor_novo?: string | null
        }
        Update: {
          campo_alterado?: string
          cidade?: string
          created_at?: string
          id?: string
          valor_novo?: string | null
        }
        Relationships: []
      }
      units: {
        Row: {
          aluguel: string | null
          cidade: string
          codigo: string
          coordenador_email: string | null
          coordenador_nome: string | null
          coordenador_telefone: string | null
          created_at: string
          endereco: string | null
          estado: string
          gerente_email: string | null
          gerente_nome: string | null
          gerente_telefone: string | null
          id: string
          responsavel_calendario: string | null
          responsavel_cap: string | null
          responsavel_rh: string | null
          universidade: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aluguel?: string | null
          cidade: string
          codigo: string
          coordenador_email?: string | null
          coordenador_nome?: string | null
          coordenador_telefone?: string | null
          created_at?: string
          endereco?: string | null
          estado: string
          gerente_email?: string | null
          gerente_nome?: string | null
          gerente_telefone?: string | null
          id?: string
          responsavel_calendario?: string | null
          responsavel_cap?: string | null
          responsavel_rh?: string | null
          universidade?: string | null
          updated_at?: string
        }
        Update: {
          aluguel?: string | null
          cidade?: string
          codigo?: string
          coordenador_email?: string | null
          coordenador_nome?: string | null
          coordenador_telefone?: string | null
          created_at?: string
          endereco?: string | null
          estado?: string
          gerente_email?: string | null
          gerente_nome?: string | null
          gerente_telefone?: string | null
          id?: string
          responsavel_calendario?: string | null
          responsavel_cap?: string | null
          responsavel_rh?: string | null
          universidade?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_distinct_cidades: {
        Args: Record<PropertyKey, never>
        Returns: {
          cidade: string
        }[]
      }
      sync_room_cards_batch: { Args: { p_cidades: Json }; Returns: Json }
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
    Enums: {},
  },
} as const
