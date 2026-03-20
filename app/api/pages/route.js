// app/api/pages/route.js
export async function POST(req) {
  try {
    const { accessToken } = await req.json();
    if (!accessToken) return Response.json({ error: "Token required" }, { status: 400 });

    // User info
    const userRes = await fetch(
      `https://graph.facebook.com/v18.0/me?fields=id,name,picture&access_token=${accessToken}`
    );
    const user = await userRes.json();

    // Pages
    const pagesRes = await fetch(
      `https://graph.facebook.com/v18.0/me/accounts?fields=id,name,access_token,picture&limit=50&access_token=${accessToken}`
    );
    const pagesData = await pagesRes.json();

    // Ad Accounts
    const adRes = await fetch(
      `https://graph.facebook.com/v18.0/me/adaccounts?fields=id,name,account_status&limit=50&access_token=${accessToken}`
    );
    const adData = await adRes.json();

    if (pagesData.error) return Response.json({ error: pagesData.error.message }, { status: 400 });

    return Response.json({
      success: true,
      user,
      pages: pagesData.data || [],
      adAccounts: (adData.data || []).map(a => ({
        id: a.id.replace("act_", ""),
        name: a.name || a.id,
        status: a.account_status
      }))
    });

  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
