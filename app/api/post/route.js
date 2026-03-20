// app/api/post/route.js
export async function POST(req) {
  try {
    const {
      pageToken, pageId,
      message, imageUrl, destUrl, displayUrl,
      cardButton, fakeCount, saveAsDraft, scheduleTime
    } = await req.json();

    if (!pageToken || !pageId || !message || !imageUrl || !destUrl) {
      return Response.json({ error: "Sab required fields daalen" }, { status: 400 });
    }

    const count = parseInt(fakeCount) || 9;
    const photoIds = [];

    // Step 1: Photos upload karo (unpublished) - fake album effect
    for (let i = 0; i < count; i++) {
      const photoId = await uploadPhoto(pageToken, pageId, imageUrl);
      if (photoId) photoIds.push({ media_fbid: photoId });
    }

    if (photoIds.length === 0) {
      return Response.json({ error: "Image upload nahi hui. Image URL publicly accessible hona chahiye." }, { status: 400 });
    }

    // Step 2: Post banao
    const postBody = new URLSearchParams({
      message,
      link: destUrl,
      display_link: displayUrl || "facebook.com",
      attached_media: JSON.stringify(photoIds),
      published: saveAsDraft ? "false" : "true",
      access_token: pageToken,
    });

    // Card button add karo
    if (cardButton && cardButton !== "none") {
      postBody.append("call_to_action", JSON.stringify({
        type: cardButton,
        value: { link: destUrl }
      }));
    }

    // Schedule
    if (scheduleTime) {
      const ts = Math.floor(new Date(scheduleTime).getTime() / 1000);
      postBody.append("scheduled_publish_time", ts.toString());
      postBody.append("published", "false");
    }

    const postRes = await fetch(
      `https://graph.facebook.com/v18.0/${pageId}/feed`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: postBody.toString(),
      }
    );

    const postData = await postRes.json();

    if (postData.id) return Response.json({ success: true, postId: postData.id });

    return Response.json({
      error: postData.error?.message || "Post create nahi hua",
      details: postData
    }, { status: 400 });

  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

async function uploadPhoto(pageToken, pageId, imageUrl) {
  try {
    const body = new URLSearchParams({
      url: imageUrl,
      published: "false",
      temporary: "true",
      access_token: pageToken,
    });
    const res = await fetch(`https://graph.facebook.com/v18.0/${pageId}/photos`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    const data = await res.json();
    return data.id || null;
  } catch { return null; }
}
