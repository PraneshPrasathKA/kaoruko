import fs from "fs";
import path from "path";
import { supabase } from "./supabase";

interface GoogleTokens {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  expires_at?: number;
}

const LOCAL_CACHE_PATH = path.join(process.cwd(), "src/lib/calendar-tokens.json");

export async function saveTokens(tokens: GoogleTokens) {
  const expiresAt = Date.now() + (tokens.expires_in || 3600) * 1000;
  const tokenData = {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expires_at: expiresAt,
  };

  // 1. Try to save to Supabase
  try {
    const { error: testErr } = await supabase.from("plans").select("count").limit(1);
    if (!testErr) {
      // Upsert in Supabase for standard cloud sync storage
      await supabase.from("calendar_tokens").upsert([
        {
          id: "00000000-0000-0000-0000-000000000000",
          provider: "google",
          access_token: tokenData.access_token,
          refresh_token: tokenData.refresh_token || null,
          expires_at: new Date(expiresAt).toISOString(),
        }
      ], { onConflict: "id" });
    }
  } catch (e) {
    // silent catch, fallback to local backup
  }

  // 2. Always write to local file as backup/sandbox fallback
  try {
    const dir = path.dirname(LOCAL_CACHE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_CACHE_PATH, JSON.stringify(tokenData, null, 2));
  } catch (err) {
    console.warn("Could not save tokens to local JSON backup", err);
  }
}

export async function getTokens() {
  // 1. Try local cache first
  let localTokens: any = null;
  try {
    if (fs.existsSync(LOCAL_CACHE_PATH)) {
      const data = fs.readFileSync(LOCAL_CACHE_PATH, "utf8");
      localTokens = JSON.parse(data);
    }
  } catch {
    // no-op
  }

  // 2. Try Supabase cloud database
  try {
    const { data: dbTokens, error } = await supabase
      .from("calendar_tokens")
      .select("*")
      .eq("provider", "google")
      .limit(1);
    if (!error && dbTokens && dbTokens.length > 0) {
      const t = dbTokens[0];
      return {
        access_token: t.access_token,
        refresh_token: t.refresh_token,
        expires_at: new Date(t.expires_at).getTime(),
      };
    }
  } catch {
    // no-op
  }

  return localTokens;
}

export async function getValidAccessToken(): Promise<string | null> {
  const tokens = await getTokens();
  if (!tokens || !tokens.access_token) {
    return null;
  }

  // If token is valid for another 5 minutes, return it
  if (tokens.expires_at && tokens.expires_at > Date.now() + 300000) {
    return tokens.access_token;
  }

  // If expired and we have a refresh token, refresh it automatically!
  if (tokens.refresh_token) {
    try {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      
      const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId || "",
          client_secret: clientSecret || "",
          refresh_token: tokens.refresh_token,
          grant_type: "refresh_token",
        }),
      });

      const data = await response.json();
      if (data.access_token) {
        await saveTokens({
          access_token: data.access_token,
          refresh_token: data.refresh_token || tokens.refresh_token, // Preserve refresh_token
          expires_in: data.expires_in,
        });
        return data.access_token;
      }
    } catch (e) {
      console.error("Error refreshing Google access token:", e);
    }
  }

  return tokens.access_token; // Return fallback
}
