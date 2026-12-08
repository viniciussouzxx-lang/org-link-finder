REVOKE ALL ON TABLE public.drive_folder_mappings FROM anon;
REVOKE ALL ON TABLE public.drive_folder_mappings FROM authenticated;
GRANT ALL ON TABLE public.drive_folder_mappings TO service_role;