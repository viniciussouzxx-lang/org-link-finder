-- Create table to store access logs and blocked emails
CREATE TABLE public.access_control (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    is_blocked BOOLEAN NOT NULL DEFAULT false,
    last_access TIMESTAMP WITH TIME ZONE,
    access_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.access_control ENABLE ROW LEVEL SECURITY;

-- Only authenticated service role can manage this table (via edge function)
CREATE POLICY "Service role only" ON public.access_control
FOR ALL USING (false);

-- Create trigger for updated_at
CREATE TRIGGER update_access_control_updated_at
BEFORE UPDATE ON public.access_control
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();