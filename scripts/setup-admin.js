import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SERVICE_ROLE_KEY) {
  console.error("Missing environment variables");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const email = "admin@miaoda.com";
const password = "Admin#2026!Xq7mKp";

async function setup() {
  // Register admin account
  const { data: authData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (signUpError) {
    // Maybe already exists, try sign in
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      console.error("Admin account creation failed:", signUpError.message, signInError.message);
      process.exit(1);
    }
    // Update role to admin
    await supabaseAdmin
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", signInData.user.id);
    console.log("Admin role updated for existing account.");
  } else {
    // Update role to admin
    await supabaseAdmin
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", authData.user.id);
    console.log("Admin account created and role set.");
  }

  console.log("========================================");
  console.log("Admin Account Credentials:");
  console.log("  Username: admin");
  console.log("  Email:    admin@miaoda.com");
  console.log("  Password: Admin#2026!Xq7mKp");
  console.log("========================================");
}

setup().catch((err) => {
  console.error(err);
  process.exit(1);
});
