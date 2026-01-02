// src/types/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      accounts: {
        Row: {
          id: string
          created_at: string
          user_id: string
          name: string
          currency: string
        }
        Insert: {
          id?: string
          created_at?: string
          user_id?: string // Supabase auth'dan otomatik alınacak
          name: string
          currency?: string
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          name?: string
          currency?: string
        }
      }
      strategies: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          name: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          created_at?: string
        }
      }
      strategy_rules: {
        Row: {
          id: string
          strategy_id: string
          rule_text: string
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          strategy_id: string
          rule_text: string
          order_index?: number
          created_at?: string
        }
        Update: {
          id?: string
          strategy_id?: string
          rule_text?: string
          order_index?: number
          created_at?: string
        }
      }
      trades: {
        Row: {
          id: string
          created_at: string
          user_id: string
          account_id: string
          strategy_id: string | null // Yeni alan
          pair: string
          direction: 'LONG' | 'SHORT'
          status: 'OPEN' | 'CLOSED'
          entry_price: number | null
          exit_price: number | null
          quantity: number | null
          pnl: number | null
          pnl_percentage: number | null
          entry_date: string | null
          exit_date: string | null
          notes: string | null
          screenshot_url: string | null
          tags: string[] | null 
        }
        Insert: {
          id?: string
          created_at?: string
          user_id?: string
          account_id: string
          strategy_id?: string | null // Yeni alan
          pair: string
          direction: 'LONG' | 'SHORT'
          status?: 'OPEN' | 'CLOSED'
          entry_price?: number | null
          exit_price?: number | null
          quantity?: number | null
          pnl?: number | null
          pnl_percentage?: number | null
          entry_date?: string | null
          exit_date?: string | null
          notes?: string | null
          screenshot_url?: string | null
          tags: string[] | null 
        }
        Update: {
          // Güncelleme yaparken tüm alanlar opsiyoneldir
          id?: string
          strategy_id?: string | null // Yeni alan
          pair?: string
          direction?: 'LONG' | 'SHORT'
          status?: 'OPEN' | 'CLOSED'
          // ... diğer alanlar ihtiyaç duyuldukça eklenebilir
        }
      }
    }
  }
}