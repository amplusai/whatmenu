import { ImageResponse } from "next/og";

export const contentType = "image/png";

// Maskable icons get cropped to a circle/rounded-square by the OS, so the
// glyph is sized smaller and centered to stay inside that safe zone.
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f97316",
          fontSize: 220,
        }}
      >
        🍜
      </div>
    ),
    { width: 512, height: 512 },
  );
}
