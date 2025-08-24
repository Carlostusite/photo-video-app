-- Create media_files table for photos and videos
CREATE TABLE IF NOT EXISTS public.media_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('image', 'video')),
  file_size BIGINT,
  mime_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.media_files ENABLE ROW LEVEL SECURITY;

-- RLS Policies for media_files
CREATE POLICY "media_files_select_own" ON public.media_files 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "media_files_insert_own" ON public.media_files 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "media_files_update_own" ON public.media_files 
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "media_files_delete_own" ON public.media_files 
  FOR DELETE USING (auth.uid() = user_id);

-- Admin can view all media files
CREATE POLICY "admin_select_all_media" ON public.media_files 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Index for better performance
CREATE INDEX IF NOT EXISTS idx_media_files_project_id ON public.media_files(project_id);
CREATE INDEX IF NOT EXISTS idx_media_files_user_id ON public.media_files(user_id);
CREATE INDEX IF NOT EXISTS idx_media_files_created_at ON public.media_files(created_at DESC);
