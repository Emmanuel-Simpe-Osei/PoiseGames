import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNxYnlscGN1ZG9remJvbGlua2VpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEzOTQyMjIsImV4cCI6MjA2Njk3MDIyMn0.mXiV1lc7uxaNM3EioLDQ9CH9nYJY7dJvhiKbyJQRekU";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
