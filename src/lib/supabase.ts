import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Proposal {
  id: string;
  customer_name: string;
  proposal_date: string;
  authorized_person: string;
  notes: string;
  total: number;
  created_at: string;
}

export interface ProposalItem {
  id: string;
  proposal_id: string;
  product_name: string;
  price: number;
  order_index: number;
  created_at: string;
}
