// Supabase client for the real backend (optional, demo-safe).
//
// The app runs 100% demo (localStorage) until these env vars are set:
//   REACT_APP_SUPABASE_URL      project URL, e.g. https://xyz.supabase.co
//   REACT_APP_SUPABASE_ANON_KEY the anon public key (safe for a public repo)
//
// Both values are non-secret by design; data is protected by the Row
// Level Security policies in docs/supabase-setup.sql. When unset, every
// caller should fall back to the demo localStorage path.

let client = null;

export function getSupabase() {
  const url = process.env.REACT_APP_SUPABASE_URL;
  const key = process.env.REACT_APP_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!client) {
    // Loaded lazily so the demo build never pays for it.
    const { createClient } = require("@supabase/supabase-js");
    client = createClient(url, key);
  }
  return client;
}

export function isBackendEnabled() {
  return Boolean(
    process.env.REACT_APP_SUPABASE_URL && process.env.REACT_APP_SUPABASE_ANON_KEY
  );
}
