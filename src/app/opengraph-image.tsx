import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "ONEBLOCK — BPSU BSCE 1A · One Identity. One Community. One Standard.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  let logoDataUri: string | null = null;
  try {
    const logoBytes = await readFile(
      join(process.cwd(), "public", "images", "oneblock-logo.jpg"),
    );
    logoDataUri = `data:image/jpeg;base64,${logoBytes.toString("base64")}`;
  } catch {
    logoDataUri = null;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#101D35",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(215, 185, 120, 0.16), transparent 55%)",
          padding: "56px 68px",
          color: "#F5F3EE",
          border: "8px solid #D7B978",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(215, 185, 120, 0.38)",
            paddingBottom: "22px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#D7B978",
              fontWeight: 700,
            }}
          >
            BATAAN PENINSULA STATE UNIVERSITY · MAIN CAMPUS
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              padding: "6px 14px",
              borderRadius: "6px",
              border: "1px solid rgba(215, 185, 120, 0.6)",
              color: "#F5F3EE",
              fontWeight: 600,
            }}
          >
            BSCE 1A
          </div>
        </div>

        {/* Center Identity */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "44px",
            marginTop: "12px",
            marginBottom: "12px",
          }}
        >
          {logoDataUri ? (
            <img
              src={logoDataUri}
              alt="ONEBLOCK logo"
              width={220}
              height={220}
              style={{
                borderRadius: "9999px",
                border: "4px solid #D7B978",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                width: 220,
                height: 220,
                borderRadius: "9999px",
                border: "4px solid #D7B978",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 56,
                fontWeight: 700,
                color: "#D7B978",
              }}
            >
              1A
            </div>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 74,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                color: "#F5F3EE",
                lineHeight: 1.05,
              }}
            >
              ONEBLOCK
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 30,
                color: "#D7B978",
                marginTop: "14px",
                fontStyle: "italic",
              }}
            >
              “One Identity. One Community. One Standard.”
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 22,
                color: "#C8D1DF",
                marginTop: "18px",
                lineHeight: 1.4,
              }}
            >
              Official Digital Hub · Class Officers, Notice Wall, Academics & Civil Engineering Library
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(215, 185, 120, 0.35)",
            paddingTop: "18px",
            fontSize: 18,
            color: "#B9C4D4",
          }}
        >
          <div style={{ display: "flex" }}>
            Bachelor of Science in Civil Engineering · Block 1A
          </div>
          <div style={{ display: "flex", color: "#D7B978", fontWeight: 600 }}>
            EN / FIL · Light & Dark Mode
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
