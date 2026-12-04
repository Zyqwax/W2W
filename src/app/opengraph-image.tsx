import { ImageResponse } from "next/og";

export const alt = "SHADE — Kaydırmayı Bırak, İzlemeye Başla";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#09090b",
          backgroundImage: "radial-gradient(circle at 50% 30%, #27141d 0%, #09090b 70%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
          padding: "48px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "4px",
            background: "linear-gradient(90deg, #e11d48, #fb7185, #e11d48)",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              background: "linear-gradient(135deg, #1B2234 0%, #101522 100%)",
              border: "1px solid rgba(248, 250, 252, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 30px -10px rgba(56, 189, 248, 0.25)",
            }}
          >
            <svg width="48" height="48" viewBox="0 0 512 512" fill="none">
              <rect x="66" y="164" width="380" height="184" rx="52" fill="#F8FAFC" />
              <rect x="98" y="196" width="138" height="110" rx="30" fill="#FF5C77" />
              <rect x="276" y="196" width="138" height="110" rx="30" fill="#38BDF8" />
            </svg>
          </div>
          <span
            style={{
              fontSize: 72,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            SHADE
          </span>
        </div>

        <p
          style={{
            fontSize: 32,
            fontWeight: 600,
            color: "#38BDF8",
            margin: "0 0 16px 0",
          }}
        >
          Kaydırmayı Bırak, İzlemeye Başla
        </p>

        <p
          style={{
            fontSize: 24,
            color: "#a1a1aa",
            maxWidth: 720,
            textAlign: "center",
            lineHeight: 1.4,
            margin: "0 0 40px 0",
          }}
        >
          Dijital platformlar arasında saatlerce gezinmeyi bırak. Sana en uygun film ve diziyi saniyeler içinde keşfet.
        </p>

        <div
          style={{
            display: "flex",
            gap: 16,
          }}
        >
          {["İzleme Listesi", "İzlenenler", "Özel Listeler", "Tavsiyeler"].map((tag) => (
            <div
              key={tag}
              style={{
                fontSize: 18,
                color: "#e4e4e7",
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                padding: "8px 20px",
                borderRadius: 999,
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
