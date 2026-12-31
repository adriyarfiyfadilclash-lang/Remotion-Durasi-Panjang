import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Subtitle } from "./Subtitle";

export type Narasi = {
  audio: string;
  durasiDetik: number;
  captions: Caption[];
};

const ALAT = ["Remotion", "Whisper", "ElevenLabs"];

export const TesKoneksi: React.FC<Narasi> = ({ audio, captions }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(135deg, #1b4dd8, #11a3a3)" }}
    >
      <Audio src={staticFile(audio)} />
      <AbsoluteFill
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: 48,
          paddingBottom: 200,
          scale: String(interpolate(frame, [0, durationInFrames], [1, 1.06])),
        }}
      >
        {ALAT.map((nama, i) => (
          <div
            key={nama}
            style={{
              padding: "56px 64px",
              borderRadius: 32,
              background: "white",
              color: "#123",
              fontFamily: "Poppins",
              fontWeight: 700,
              fontSize: 64,
              scale: String(
                spring({ frame: frame - i * 8, fps, config: { damping: 13 } }),
              ),
            }}
          >
            {nama}
          </div>
        ))}
      </AbsoluteFill>
      <Subtitle captions={captions} />
    </AbsoluteFill>
  );
};
