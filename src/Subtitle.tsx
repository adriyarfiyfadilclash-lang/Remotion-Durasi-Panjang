import { type Caption, createTikTokStyleCaptions } from "@remotion/captions";
import { loadFont } from "@remotion/google-fonts/Poppins";
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

const { fontFamily } = loadFont("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

export const Subtitle: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const { pages } = useMemo(
    () =>
      createTikTokStyleCaptions({
        captions,
        combineTokensWithinMilliseconds: 1500,
      }),
    [captions],
  );
  const page = pages.findLast((p) => p.startMs <= ms);
  if (!page) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "0 160px 110px",
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: 72,
          lineHeight: 1.25,
          textAlign: "center",
          whiteSpace: "pre-wrap",
          color: "white",
          textShadow: "0 4px 18px rgba(0,0,0,0.55)",
        }}
      >
        {page.tokens.map((t, i) => (
          <span
            key={t.fromMs}
            style={{
              color: t.fromMs <= ms && ms < t.toMs ? "#FFD23F" : "white",
            }}
          >
            {i === 0 ? t.text.trimStart() : t.text}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
