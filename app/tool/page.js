"use client";
import { useState, useRef, useCallback, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const CARD_BUTTONS = [
  { value: "none", label: "No Button" },
  { value: "LEARN_MORE", label: "Learn More" },
  { value: "SHOP_NOW", label: "Shop Now" },
  { value: "SIGN_UP", label: "Sign Up" },
  { value: "BOOK_TRAVEL", label: "Book Now" },
  { value: "CONTACT_US", label: "Contact Us" },
  { value: "WATCH_MORE", label: "Watch More" },
  { value: "DOWNLOAD", label: "Download" },
  { value: "GET_OFFER", label: "Get Offer" },
];

function ToolContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [user, setUser] = useState(null);
  const [pages, setPages] = useState([]);
  const [adAccounts, setAdAccounts] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [selectedAd, setSelectedAd] = useState(null);
  const [message, setMessage] = useState("");
  const [destUrl, setDestUrl] = useState("");
  const [displayUrl, setDisplayUrl] = useState("facebook.com");
  const [imageUrl, setImageUrl] = useState("");
  const [previewImg, setPreviewImg] = useState(null);
  const [cardButton, setCardButton] = useState("LEARN_MORE");
  const [cardTitle, setCardTitle] = useState("");
  const [fakeCount, setFakeCount] = useState(9);
  const [fakeEnabled, setFakeEnabled] = useState(true);
  const [saveAsDraft, setSaveAsDraft] = useState(false);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleTime, setScheduleTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState("");
  const fileRef = useRef();

  useEffect(() => {
    if (!token) { router.push("/"); return; }
    loadData();
  }, [token]);

  const loadData = async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken: token }),
      });
      const data = await res.json();
      if (data.error) { router.push("/?error=" + encodeURIComponent(data.error)); return; }
      setUser(data.user);
      setPages(data.pages || []);
      setAdAccounts(data.adAccounts || []);
      if (data.pages?.length > 0) setSelectedPage(data.pages[0]);
      if (data.adAccounts?.length > 0) setSelectedAd(data.adAccounts[0]);
    } catch (e) {
      router.push("/?error=" + encodeURIComponent(e.message));
    } finally {
      setLoadingData(false);
    }
  };

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setPreviewImg(e.target.result);
    reader.readAsDataURL(file);
  };

  const handlePaste = useCallback((e) => {
    for (let item of (e.clipboardData?.items || [])) {
      if (item.type.startsWith("image/")) { handleFile(item.getAsFile()); break; }
    }
  }, []);

  const runPost = async () => {
    if (!selectedPage) return setResult({ type: "error", msg: "❌ Page select karein!" });
    if (!message.trim()) return setResult({ type: "error", msg: "❌ Message likhein!" });
    if (!destUrl.trim()) return setResult({ type: "error", msg: "❌ Destination URL daalen!" });
    if (!imageUrl.trim()) return setResult({ type: "error", msg: "❌ Image URL daalen!" });

    setLoading(true);
    setResult(null);
    setProgress("Photos upload ho rahi hain...");

    try {
      const res = await fetch("/api/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageToken: selectedPage.access_token,
          pageId: selectedPage.id,
          message,
          imageUrl,
          destUrl,
          displayUrl,
          cardButton: cardButton === "none" ? null : cardButton,
          fakeCount: fakeEnabled ? fakeCount : 1,
          saveAsDraft,
          scheduleTime: scheduleEnabled ? scheduleTime : null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setResult({ type: "success", msg: `✅ Post ho gaya! Post ID: ${data.postId}` });
      } else {
        setResult({ type: "error", msg: "❌ " + (data.error || "Error hua") });
      }
    } catch (e) {
      setResult({ type: "error", msg: "❌ " + e.message });
    } finally {
      setLoading(false);
      setProgress("");
    }
  };

  if (loadingData) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", flexDirection: "column", gap: 16, fontFamily: "sans-serif", background: "#e8f0fe" }}>
        <div style={{ width: 40, height: 40, border: "4px solid #e4e6ea", borderTop: "4px solid #1877f2", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 15, color: "#666" }}>Pages load ho rahi hain...</div>
      </div>
    );
  }

  const inp = { width: "100%", border: "1px solid #ccd0d5", borderRadius: 6, padding: "7px 10px", fontSize: 13, outline: "none", boxSizing: "border-box", background: "white" };
  const lbl = { fontSize: 11, fontWeight: 600, color: "#65676b", marginBottom: 4, display: "block" };

  return (
    <div style={{ fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", minHeight: "100vh", background: "#e8f0fe", fontSize: 13 }} onPaste={handlePaste}>

      {/* Navbar */}
      <div style={{ background: "white", borderBottom: "1px solid #ddd", padding: "10px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
        <div style={{ fontSize: 18, fontWeight: 800 }}>
          <span style={{ color: "#1877f2" }}>OneCard</span>
          <span style={{ color: "#333" }}> Tool</span>
        </div>
        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: "#444" }}>👤 {user.name}</span>
            <button onClick={() => router.push("/")}
              style={{ fontSize: 12, color: "#666", background: "#f0f2f5", border: "none", borderRadius: 6, padding: "5px 12px", cursor: "pointer" }}>
              Logout
            </button>
          </div>
        )}
      </div>

      {/* Main */}
      <div style={{ maxWidth: 960, margin: "20px auto", background: "white", borderRadius: 12, boxShadow: "0 2px 16px rgba(0,0,0,0.08)", overflow: "hidden", display: "flex", minHeight: 600 }}>

        {/* LEFT PANEL */}
        <div style={{ width: 240, minWidth: 240, borderRight: "1px solid #e4e6ea", padding: 16, background: "#fafafa", overflowY: "auto" }}>

          {/* User info */}
          {user && (
            <div style={{ background: "white", border: "1px solid #e4e6ea", borderRadius: 8, padding: "8px 10px", display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#1877f2", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
                <div style={{ fontSize: 10, color: "#137333" }}>✅ Connected</div>
              </div>
            </div>
          )}

          {/* Pages */}
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>Facebook Pages</label>
            <select style={inp} value={selectedPage?.id || ""}
              onChange={e => setSelectedPage(pages.find(p => p.id === e.target.value))}>
              {pages.length === 0 && <option>No pages found</option>}
              {pages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          {/* Ad Accounts */}
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>Ad Accounts</label>
            <select style={inp} value={selectedAd?.id || ""}
              onChange={e => setSelectedAd(adAccounts.find(a => a.id === e.target.value))}>
              {adAccounts.length === 0 && <option>No ad accounts</option>}
              {adAccounts.map(a => <option key={a.id} value={a.id}>{a.name || a.id}</option>)}
            </select>
          </div>

          {/* Primary Text / Message */}
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>Primary text</label>
            <textarea style={{ ...inp, minHeight: 75, resize: "vertical" }}
              placeholder="Write something..."
              value={message} onChange={e => setMessage(e.target.value)} />
          </div>

          {/* Card Buttons */}
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>Card Buttons</label>
            <select style={inp} value={cardButton} onChange={e => setCardButton(e.target.value)}>
              {CARD_BUTTONS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </div>

          {/* Destination URL */}
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>Destination URL :</label>
            <input style={inp} placeholder="Your target website"
              value={destUrl} onChange={e => setDestUrl(e.target.value)} />
          </div>

          {/* Display URL */}
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>Fake display Link :</label>
            <input style={inp} value={displayUrl}
              onChange={e => setDisplayUrl(e.target.value)} />
          </div>

          {/* Fake More */}
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>Fake more</label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ position: "relative", width: 36, height: 20, flexShrink: 0 }}>
                <input type="checkbox" id="ft" checked={fakeEnabled}
                  onChange={e => setFakeEnabled(e.target.checked)}
                  style={{ opacity: 0, width: 0, height: 0 }} />
                <label htmlFor="ft" style={{ position: "absolute", inset: 0, background: fakeEnabled ? "#1877f2" : "#ccc", borderRadius: 20, cursor: "pointer" }}>
                  <span style={{ position: "absolute", width: 14, height: 14, background: "white", borderRadius: "50%", top: 3, left: fakeEnabled ? 19 : 3, transition: "0.2s" }} />
                </label>
              </div>
              <input type="number" value={fakeCount} min={1} max={20}
                onChange={e => setFakeCount(parseInt(e.target.value))}
                style={{ ...inp, width: 60, textAlign: "center" }} />
            </div>
          </div>

          {/* Save as draft */}
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
            <input type="checkbox" id="draft" checked={saveAsDraft}
              onChange={e => setSaveAsDraft(e.target.checked)} style={{ accentColor: "#1877f2" }} />
            <label htmlFor="draft" style={{ fontSize: 12, color: "#444", cursor: "pointer" }}>Save as draft</label>
          </div>

          {/* Schedule */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: scheduleEnabled ? 8 : 0 }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: "#444" }}>Schedule :</span>
              <div style={{ position: "relative", width: 36, height: 20 }}>
                <input type="checkbox" id="sch" checked={scheduleEnabled}
                  onChange={e => setScheduleEnabled(e.target.checked)}
                  style={{ opacity: 0, width: 0, height: 0 }} />
                <label htmlFor="sch" style={{ position: "absolute", inset: 0, background: scheduleEnabled ? "#1877f2" : "#ccc", borderRadius: 20, cursor: "pointer" }}>
                  <span style={{ position: "absolute", width: 14, height: 14, background: "white", borderRadius: "50%", top: 3, left: scheduleEnabled ? 19 : 3, transition: "0.2s" }} />
                </label>
              </div>
            </div>
            {scheduleEnabled && (
              <input type="datetime-local" style={inp}
                value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} />
            )}
          </div>

          {/* RUN POST */}
          <button style={{
            width: "100%", background: loading ? "#8ab4f8" : "#1877f2",
            color: "white", border: "none", borderRadius: 6,
            padding: "11px", fontSize: 14, fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
            letterSpacing: 0.5,
          }} onClick={runPost} disabled={loading}>
            {loading ? `⏳ ${progress}` : "RUN POST"}
          </button>

          {/* Page card bottom */}
          {selectedPage && (
            <div style={{ marginTop: 12, background: "white", border: "1px solid #e4e6ea", borderRadius: 8, padding: "8px 10px", display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#1877f2", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                {selectedPage.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{selectedPage.name}</div>
                <div style={{ fontSize: 10, color: "#999" }}>{selectedPage.id}</div>
              </div>
              <span style={{ color: "#1877f2" }}>✔</span>
            </div>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div style={{ flex: 1, padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Page Header */}
          {selectedPage && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px solid #e4e6ea" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#1877f2", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 16, fontWeight: 700 }}>
                  {selectedPage.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{selectedPage.name}</div>
                  <div style={{ fontSize: 11, color: "#999" }}>{selectedPage.id}</div>
                </div>
              </div>
              {/* PUBLISH badge */}
              <div style={{ background: "#42b72a", color: "white", fontSize: 12, fontWeight: 700, padding: "5px 14px", borderRadius: 6 }}>
                PUBLISH
              </div>
            </div>
          )}

          {/* Photo Preview */}
          <div style={{ background: "#f0f2f5", borderRadius: 10, overflow: "hidden" }}>
            {/* Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 3, height: 240 }}>

              {/* Main left */}
              <div style={{ gridRow: "1/3", background: "#ccd0d5", overflow: "hidden", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", flexDirection: "column", gap: 8 }}
                onClick={() => fileRef.current.click()}>
                {previewImg
                  ? <img src={previewImg} style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute" }} />
                  : <>
                    <button style={{ background: "white", border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.2)", zIndex: 1, position: "relative" }}
                      onClick={e => { e.stopPropagation(); fileRef.current.click(); }}>
                      🖼 Add Photos
                    </button>
                    <span style={{ color: "#aaa", fontSize: 16 }}>Ctrl + v</span>
                  </>}
              </div>

              {/* Top right */}
              <div style={{ background: "#ccd0d5", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {previewImg
                  ? <img src={previewImg} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <span style={{ color: "#aaa", fontSize: 13 }}>Ctrl + v</span>}
              </div>

              {/* Bottom right +9 */}
              <div style={{ background: "#555", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                {previewImg && <img src={previewImg} style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", filter: "brightness(0.4)" }} />}
                <span style={{ color: "white", fontSize: 28, fontWeight: 700, position: "relative", zIndex: 1 }}>
                  +{fakeEnabled ? fakeCount : 1}
                </span>
              </div>
            </div>

            {/* Bottom bar - URL + Button */}
            <div style={{ background: "#e4e6ea", padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 11, color: "#65676b" }}>{displayUrl || "facebook.com"}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#1c1e21", marginTop: 2 }}>
                  {message.slice(0, 40) || "Card title..."}
                </div>
              </div>
              {cardButton !== "none" && (
                <div style={{ background: "#e2e5e9", border: "1px solid #ccd0d5", borderRadius: 6, padding: "6px 14px", fontSize: 13, fontWeight: 600, color: "#4b4f56", whiteSpace: "nowrap" }}>
                  {CARD_BUTTONS.find(b => b.value === cardButton)?.label || "Learn More"}
                </div>
              )}
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label style={lbl}>Image URL (publicly hosted):</label>
            <input style={inp}
              placeholder="https://example.com/image.jpg"
              value={imageUrl}
              onChange={e => { setImageUrl(e.target.value); if (e.target.value) setPreviewImg(e.target.value); }} />
          </div>

          {/* Website URL preview */}
          {destUrl && (
            <div style={{ fontSize: 12, color: "#65676b", background: "#f0f2f5", padding: "6px 10px", borderRadius: 6 }}>
              🔗 {destUrl}
            </div>
          )}

          {/* Result */}
          {result && (
            <div style={{
              borderRadius: 8, padding: "12px 16px", fontSize: 13,
              background: result.type === "success" ? "#e6f4ea" : "#fce8e6",
              color: result.type === "success" ? "#137333" : "#c5221f",
              border: `1px solid ${result.type === "success" ? "#a8d5b5" : "#f5c6c5"}`,
              fontWeight: 500,
            }}>
              {result.msg}
            </div>
          )}
        </div>
      </div>

      <input type="file" ref={fileRef} accept="image/*" style={{ display: "none" }}
        onChange={e => handleFile(e.target.files[0])} />
    </div>
  );
}

export default function ToolPage() {
  return (
    <Suspense fallback={<div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>Loading...</div>}>
      <ToolContent />
    </Suspense>
  );
}
