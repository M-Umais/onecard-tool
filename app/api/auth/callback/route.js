// app/api/auth/callback/route.js
import { redirect } from "next/navigation";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) return redirect("/?error=login_failed");

  try {
    const appId = process.env.NEXT_PUBLIC_FB_APP_ID;
    const appSecret = process.env.FB_APP_SECRET;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://onecard-tau.vercel.app";
    const redirectUri = `${baseUrl}/api/auth/callback`;

    // Code → Access Token
    const tokenRes = await fetch(
      `https://graph.facebook.com/v18.0/oauth/access_token?` +
      `client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&client_secret=${appSecret}&code=${code}`
    );
    const tokenData = await tokenRes.json();

    if (tokenData.error) return redirect("/?error=" + encodeURIComponent(tokenData.error.message));

    // Token ko tool page pe bhejo
    return redirect(`/tool?token=${tokenData.access_token}`);

  } catch (err) {
    return redirect("/?error=" + encodeURIComponent(err.message));
  }
}
