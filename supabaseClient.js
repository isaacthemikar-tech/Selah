import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://eatodbhpoirvtbwimczq.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVhdG9kYmhwb2lydnRid2ltY3pxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2MTQ3MDYsImV4cCI6MjA3NzE5MDcwNn0.xxXe5KNJQNuGGdxhaPAyyj5-Y6agmCO62IQQtcKDvCs";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
