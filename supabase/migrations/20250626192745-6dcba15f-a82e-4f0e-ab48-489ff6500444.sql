
-- Create service_categories table
CREATE TABLE public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add updated_at trigger
CREATE TRIGGER update_service_categories_updated_at
  BEFORE UPDATE ON public.service_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default categories
INSERT INTO public.service_categories (name, icon, color, sort_order) VALUES
  ('חשמל', '⚡', '#FFD700', 1),
  ('אינסטלציה', '🔧', '#4169E1', 2),
  ('מיזוג אוויר', '❄️', '#87CEEB', 3),
  ('גז', '🔥', '#FF4500', 4),
  ('רטיבות', '💧', '#4682B4', 5),
  ('חלונות', '🪟', '#32CD32', 6),
  ('דלתות', '🚪', '#8B4513', 7),
  ('ניקיון', '🧹', '#FF69B4', 8),
  ('צביעה', '🎨', '#FF6347', 9),
  ('אחר', '📋', '#808080', 10);

-- Enable RLS on service_categories
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;

-- RLS Policy: All authenticated users can view active categories
CREATE POLICY "Authenticated users can view active categories"
  ON public.service_categories
  FOR SELECT
  TO authenticated
  USING (is_active = TRUE);

-- RLS Policy: Only admins can manage categories
CREATE POLICY "Admins can manage categories"
  ON public.service_categories
  FOR ALL
  TO authenticated
  USING (public.is_user_admin())
  WITH CHECK (public.is_user_admin());

-- Add new category_id column to service_requests
ALTER TABLE public.service_requests 
ADD COLUMN category_id UUID REFERENCES public.service_categories(id);

-- Update existing service_requests to use new category system
UPDATE public.service_requests 
SET category_id = (
  SELECT id FROM public.service_categories 
  WHERE 
    (service_requests.category = 'electricity' AND service_categories.name = 'חשמל') OR
    (service_requests.category = 'plumbing' AND service_categories.name = 'אינסטלציה') OR
    (service_requests.category = 'hvac' AND service_categories.name = 'מיזוג אוויר') OR
    (service_requests.category = 'gas' AND service_categories.name = 'גז') OR
    (service_requests.category = 'dampness' AND service_categories.name = 'רטיבות') OR
    (service_requests.category = 'windows' AND service_categories.name = 'חלונות') OR
    (service_requests.category = 'doors' AND service_categories.name = 'דלתות') OR
    (service_requests.category = 'cleaning' AND service_categories.name = 'ניקיון') OR
    (service_requests.category = 'painting' AND service_categories.name = 'צביעה') OR
    (service_requests.category IN ('other', 'אחר') AND service_categories.name = 'אחר')
  LIMIT 1
);

-- Set default category for any remaining NULL values
UPDATE public.service_requests 
SET category_id = (SELECT id FROM public.service_categories WHERE name = 'אחר' LIMIT 1)
WHERE category_id IS NULL;

-- Make category_id NOT NULL after updating existing data
ALTER TABLE public.service_requests 
ALTER COLUMN category_id SET NOT NULL;

-- Drop the old category column
ALTER TABLE public.service_requests 
DROP COLUMN category;
