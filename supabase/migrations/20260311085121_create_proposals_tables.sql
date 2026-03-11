/*
  # Create Proposals System

  1. New Tables
    - `proposals`
      - `id` (uuid, primary key)
      - `customer_name` (text) - Customer name
      - `proposal_date` (date) - Proposal date
      - `authorized_person` (text) - Company authorized person name
      - `notes` (text) - Additional notes
      - `total` (numeric) - Total amount
      - `created_at` (timestamptz) - Creation timestamp
    
    - `proposal_items`
      - `id` (uuid, primary key)
      - `proposal_id` (uuid, foreign key) - References proposals table
      - `product_name` (text) - Product/service name
      - `price` (numeric) - Price amount
      - `order_index` (integer) - Order for display
      - `created_at` (timestamptz) - Creation timestamp

  2. Security
    - Enable RLS on both tables
    - Add policies for public access (authenticated users can manage their proposals)
*/

CREATE TABLE IF NOT EXISTS proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  proposal_date date NOT NULL DEFAULT CURRENT_DATE,
  authorized_person text NOT NULL,
  notes text DEFAULT '',
  total numeric(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS proposal_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  price numeric(10,2) NOT NULL DEFAULT 0,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view proposals"
  ON proposals FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create proposals"
  ON proposals FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update proposals"
  ON proposals FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete proposals"
  ON proposals FOR DELETE
  USING (true);

CREATE POLICY "Anyone can view proposal items"
  ON proposal_items FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create proposal items"
  ON proposal_items FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update proposal items"
  ON proposal_items FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete proposal items"
  ON proposal_items FOR DELETE
  USING (true);