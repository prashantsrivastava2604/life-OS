export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      development_categories: {
        Row: { id: string; user_id: string; name: string; color: string; score: number; sort_order: number; created_at: string; updated_at: string };
        Insert: { id?: string; user_id?: string; name: string; color?: string; score?: number; sort_order?: number; created_at?: string; updated_at?: string };
        Update: { id?: string; user_id?: string; name?: string; color?: string; score?: number; sort_order?: number; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      goals: {
        Row: { id: string; user_id: string; category_id: string | null; title: string; progress: number; due_on: string | null; status: string; check_in_interval_days: number; next_check_in_at: string | null; last_check_in_at: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; user_id?: string; category_id?: string | null; title: string; progress?: number; due_on?: string | null; status?: string; check_in_interval_days?: number; next_check_in_at?: string | null; last_check_in_at?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; user_id?: string; category_id?: string | null; title?: string; progress?: number; due_on?: string | null; status?: string; check_in_interval_days?: number; next_check_in_at?: string | null; last_check_in_at?: string | null; created_at?: string; updated_at?: string };
        Relationships: [{ foreignKeyName: "goals_category_id_fkey"; columns: ["category_id"]; isOneToOne: false; referencedRelation: "development_categories"; referencedColumns: ["id"] }];
      };
      activity_entries: {
        Row: { id: string; user_id: string; category_id: string | null; title: string; detail: string; duration_minutes: number | null; happened_at: string; created_at: string };
        Insert: { id?: string; user_id?: string; category_id?: string | null; title: string; detail?: string; duration_minutes?: number | null; happened_at?: string; created_at?: string };
        Update: { id?: string; user_id?: string; category_id?: string | null; title?: string; detail?: string; duration_minutes?: number | null; happened_at?: string; created_at?: string };
        Relationships: [{ foreignKeyName: "activity_entries_category_id_fkey"; columns: ["category_id"]; isOneToOne: false; referencedRelation: "development_categories"; referencedColumns: ["id"] }];
      };
      push_subscriptions: {
        Row: { id: string; user_id: string; endpoint: string; subscription: Json; created_at: string; updated_at: string };
        Insert: { id?: string; user_id?: string; endpoint: string; subscription: Json; created_at?: string; updated_at?: string };
        Update: { id?: string; user_id?: string; endpoint?: string; subscription?: Json; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      push_deliveries: {
        Row: { id: string; goal_id: string; subscription_id: string; due_at: string; sent_at: string };
        Insert: { id?: string; goal_id: string; subscription_id: string; due_at: string; sent_at?: string };
        Update: { id?: string; goal_id?: string; subscription_id?: string; due_at?: string; sent_at?: string };
        Relationships: [];
      };
      knowledge_items: {
        Row: { id: string; user_id: string; title: string; prompt: string; answer: string; interval_days: number; repetition_count: number; next_review_at: string | null; last_reviewed_at: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; user_id?: string; title: string; prompt: string; answer: string; interval_days?: number; repetition_count?: number; next_review_at?: string | null; last_reviewed_at?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; user_id?: string; title?: string; prompt?: string; answer?: string; interval_days?: number; repetition_count?: number; next_review_at?: string | null; last_reviewed_at?: string | null; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      knowledge_push_deliveries: {
        Row: { id: string; knowledge_item_id: string; subscription_id: string; due_at: string; sent_at: string };
        Insert: { id?: string; knowledge_item_id: string; subscription_id: string; due_at: string; sent_at?: string };
        Update: { id?: string; knowledge_item_id?: string; subscription_id?: string; due_at?: string; sent_at?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
