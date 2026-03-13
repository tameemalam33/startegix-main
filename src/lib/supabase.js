import { createClient, processLock } from "@supabase/supabase-js";

const supabaseUrl = "https://bwgetktuxmfqfeiiaira.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3Z2V0a3R1eG1mcWZlaWlhaXJhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI1MjM1MzIsImV4cCI6MjA4ODA5OTUzMn0.a8N-RuQLz-jQctKE7pMH0BZdY5WR1K1iYm23v3H1m5U";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    lock: processLock,
  },
});
