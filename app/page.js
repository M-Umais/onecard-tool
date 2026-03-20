"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

const APP_ID = "1611956333408714";
const BASE_URL = "https://onecard-tau.vercel.app";

function LoginPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  const loginUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
    `client_id=${APP_ID}` +
    `&redirect_uri=${encodeURIComponent(BASE_URL + "/api/auth/callback")}` +
    `&scope=pages_show_list,pages_manage_posts,pages_read_engagement,business_management` +
    `&response_type=code`;

  return (
    <div style={{ fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", minHeight: "100vh", background: "#e8f0fe" }}>

      {/* Navbar */}
      <div style={{ background: "white", borderBottom: "1px solid #ddd", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
        <div style={{ fontSize: 20, fontWeight: 800 }}>
          <span style={{ color: "#1877f2" }}>OneCard</span>
          <span style={{ color: "#333" }}> Tool</span>
        </div>
        <div style={{ fontSize: 12, color: "#999" }}>Facebook Marketing Tool</div>
      </div>

      {/* Login Box */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "calc(100vh - 60px)", padding: 20 }}>
        <div style={{ background: "white", borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.1)", padding: 48, maxWidth: 440, width: "100%", textAlign: "center" }}>

          <div style={{ fontSize: 56, marginBottom: 16 }}>🎴</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#1c1e21", marginBottom: 8, margin: "0 0 8px" }}>OneCard Post Tool</h1>
          <p style={{ fontSize: 14, color: "#65676b", marginBottom: 32, lineHeight: 1.6 }}>
            Facebook pe One Card Fake Album Post banayein.<br />
            Pages aur Ad Accounts automatically load honge.
          </p>

          {error && (
            <div style={{ background: "#fce8e6", color: "#c5221f", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 20, border: "1px solid #f5c6c5" }}>
              ❌ {decodeURIComponent(error)}
            </div>
          )}

          {/* Features */}
          <div style={{ background: "#f0f2f5", borderRadius: 10, padding: "14px 18px", marginBottom: 28, textAlign: "left" }}>
            {[
              ["✅", "Pages automatically detect honge"],
              ["✅", "Ad Accounts automatically load honge"],
              ["✅", "One Card Fake Album Post (+9 effect)"],
              ["✅", "Card Buttons (Learn More, Shop Now, etc.)"],
              ["✅", "Image upload + URL support"],
              ["✅", "Schedule post option"],
            ].map(([icon, text], i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "4px 0", fontSize: 13, color: "#444" }}>
                <span>{icon}</span><span>{text}</span>
              </div>
            ))}
          </div>

          {/* Login Button */}
          <a href={loginUrl} style={{ textDecoration: "none", display: "block" }}>
            <button style={{
              width: "100%", background: "#1877f2", color: "white",
              border: "none", borderRadius: 10, padding: "14px",
              fontSize: 16, fontWeight: 700, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
              boxShadow: "0 4px 12px rgba(24,119,242,0.3)",
              transition: "all 0.2s",
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Facebook se Login Karein
            </button>
          </a>

          <p style={{ fontSize: 11, color: "#bcc0c4", marginTop: 16 }}>
            Login karne par Pages aur Ad Accounts access liya jayega
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>Loading...</div>}>
      <LoginPage />
    </Suspense>
  );
}
