/* Supabase client for the static DEX site. Never use a secret/service_role key here. */
(function () {
  "use strict";
  const SUPABASE_URL = "https://zwahhgwkfnipkadchwwx.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_sb-tz0en4S2hAbUbGrZaDg_ndFVx4Ue";
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("DEX: no se pudo cargar Supabase JS.");
    return;
  }
  window.dexSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
})();