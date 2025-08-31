-- Supabase Database Schema for coderCafe
-- Run this SQL in your Supabase project's SQL Editor

-- Create the tasks table
CREATE TABLE IF NOT EXISTS public.tasks (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    reward NUMERIC DEFAULT 0,
    location TEXT DEFAULT '',
    category TEXT DEFAULT '',
    deadline TIMESTAMPTZ,
    contact TEXT DEFAULT '',
    latitude NUMERIC,
    longitude NUMERIC,
    image_url TEXT,
    poster_wallet TEXT DEFAULT '',
    poster_email TEXT DEFAULT '',
    worker_wallet TEXT,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'accepted', 'submitted', 'completed', 'paid', 'cancelled')),
    tx_hash TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Work submission fields
    submission_url TEXT,
    submission_notes TEXT,
    submission_file_url TEXT,
    submitted_at TIMESTAMPTZ,
    
    -- Review fields
    review_notes TEXT,
    approved_at TIMESTAMPTZ,
    payout_tx_hash TEXT
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_poster_wallet ON public.tasks(poster_wallet);
CREATE INDEX IF NOT EXISTS idx_tasks_worker_wallet ON public.tasks(worker_wallet);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON public.tasks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_location ON public.tasks(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Enable Row Level Security (RLS)
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Create policies for Row Level Security
-- Allow anyone to read tasks (public marketplace)
CREATE POLICY "Anyone can view tasks" ON public.tasks
    FOR SELECT USING (true);

-- Allow anyone to insert tasks (posting tasks)
CREATE POLICY "Anyone can create tasks" ON public.tasks
    FOR INSERT WITH CHECK (true);

-- Allow poster to update their own tasks
CREATE POLICY "Poster can update own tasks" ON public.tasks
    FOR UPDATE USING (poster_wallet = current_setting('request.jwt.claims', true)::json->>'wallet_address');

-- Allow worker to update tasks they're assigned to (for submissions)
CREATE POLICY "Worker can update assigned tasks" ON public.tasks
    FOR UPDATE USING (worker_wallet = current_setting('request.jwt.claims', true)::json->>'wallet_address');

-- Alternative simpler policy if JWT claims don't work - allow all updates for now
-- You can restrict this later based on your authentication setup
DROP POLICY IF EXISTS "Poster can update own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Worker can update assigned tasks" ON public.tasks;

CREATE POLICY "Allow task updates" ON public.tasks
    FOR UPDATE USING (true);

-- Allow deletion (for cleanup if needed)
CREATE POLICY "Allow task deletion" ON public.tasks
    FOR DELETE USING (true);

-- Create a projects table if needed (based on the smart contract structure)
CREATE TABLE IF NOT EXISTS public.projects (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    reward NUMERIC DEFAULT 0,
    client_wallet TEXT DEFAULT '',
    developer_wallet TEXT,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'accepted', 'completed', 'paid', 'cancelled')),
    tx_hash TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    deadline TIMESTAMPTZ,
    category TEXT DEFAULT '',
    contact TEXT DEFAULT ''
);

-- Enable RLS for projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Create policies for projects
CREATE POLICY "Anyone can view projects" ON public.projects
    FOR SELECT USING (true);

CREATE POLICY "Anyone can create projects" ON public.projects
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow project updates" ON public.projects
    FOR UPDATE USING (true);

CREATE POLICY "Allow project deletion" ON public.projects
    FOR DELETE USING (true);

-- Create indexes for projects
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_client_wallet ON public.projects(client_wallet);
CREATE INDEX IF NOT EXISTS idx_projects_developer_wallet ON public.projects(developer_wallet);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);

-- Insert some sample data for testing (optional)
INSERT INTO public.tasks (title, description, reward, location, category, poster_wallet, status) VALUES
('Build React Dashboard', 'Need a modern admin dashboard with charts and data visualization', 0.5, 'Remote', 'Frontend Development', '0x1234567890123456789012345678901234567890', 'open'),
('Smart Contract Audit', 'Security audit for DeFi protocol smart contracts', 1.0, 'Remote', 'Blockchain Development', '0x0987654321098765432109876543210987654321', 'open'),
('Mobile App UI Design', 'Design modern UI/UX for mobile application', 0.3, 'New York, NY', 'Design', '0x1111222233334444555566667777888899990000', 'open')
ON CONFLICT DO NOTHING;

-- Grant necessary permissions
GRANT ALL ON public.tasks TO anon;
GRANT ALL ON public.tasks TO authenticated;
GRANT ALL ON public.projects TO anon;
GRANT ALL ON public.projects TO authenticated;

-- Grant sequence permissions
GRANT USAGE, SELECT ON SEQUENCE public.tasks_id_seq TO anon;
GRANT USAGE, SELECT ON SEQUENCE public.tasks_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.projects_id_seq TO anon;
GRANT USAGE, SELECT ON SEQUENCE public.projects_id_seq TO authenticated;
