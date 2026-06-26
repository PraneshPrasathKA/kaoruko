import { NextRequest, NextResponse } from "next/server";
import { saveTokens } from "@/lib/calendarTokenManager";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const redirectUri = `${appUrl}/api/calendar/callback`;

  if (!code) {
    return NextResponse.json({ error: "Authorization code not provided" }, { status: 400 });
  }

  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId || "",
        client_secret: clientSecret || "",
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokens = await response.json();
    
    if (tokens.error) {
      return NextResponse.json({ error: tokens.error_description || tokens.error }, { status: 500 });
    }

    // Save fresh tokens
    await saveTokens(tokens);

    // Return a self-closing glassmorphic HTML page that notifies the parent window
    const successHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Calendar Authentication Success</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800&family=Inter:wght@400;500&display=swap" rel="stylesheet">
        <style>
          body {
            background-color: #020104;
            color: #f3f4f6;
            font-family: 'Inter', sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
            overflow: hidden;
            background-image: radial-gradient(rgba(139, 92, 246, 0.05) 1px, transparent 1px);
            background-size: 20px 20px;
          }
          .card {
            background: rgba(4, 3, 8, 0.75);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 92, 246, 0.25);
            border-radius: 12px;
            padding: 40px;
            text-align: center;
            box-shadow: 0 0 30px rgba(139, 92, 246, 0.2);
            max-width: 400px;
            position: relative;
          }
          h1 {
            font-family: 'Outfit', sans-serif;
            color: #22d3ee;
            font-weight: 800;
            margin-top: 0;
            text-shadow: 0 0 8px rgba(34, 211, 238, 0.4);
            letter-spacing: 0.05em;
            text-transform: uppercase;
          }
          p {
            font-size: 14px;
            color: #a1a1aa;
            line-height: 1.6;
          }
          .btn {
            display: inline-block;
            margin-top: 20px;
            background: rgba(34, 211, 238, 0.05);
            border: 1px solid #22d3ee;
            color: #22d3ee;
            padding: 10px 20px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            transition: all 0.3s ease;
            text-transform: uppercase;
            font-family: monospace;
          }
          .btn:hover {
            background: #22d3ee;
            color: #020104;
            box-shadow: 0 0 15px rgba(34, 211, 238, 0.6);
          }
          .spinner {
            width: 40px;
            height: 40px;
            border: 3px solid rgba(139, 92, 246, 0.1);
            border-top-color: #22d3ee;
            border-radius: 50%;
            animation: spin 1s infinite linear;
            margin: 20px auto;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        </style>
        <script>
          window.onload = function() {
            setTimeout(() => {
              if (window.opener) {
                window.opener.postMessage("CALENDAR_AUTH_SUCCESS", "*");
                window.close();
              } else {
                window.location.href = "/";
              }
            }, 1500);
          }
        </script>
      </head>
      <body>
        <div class="card">
          <h1>Sync Established</h1>
          <div class="spinner"></div>
          <p>Google Calendar has been successfully paired with your Kaoruko personal assistant cockpit environment.</p>
          <p style="font-size: 11px; color: #7c77a6;">This window will self-destruct in a moment...</p>
          <button onclick="window.close()" class="btn">[ Terminate Window ]</button>
        </div>
      </body>
      </html>
    `;

    return new NextResponse(successHtml, {
      headers: { "Content-Type": "text/html" },
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to exchange callback code", details: err.message }, { status: 500 });
  }
}
