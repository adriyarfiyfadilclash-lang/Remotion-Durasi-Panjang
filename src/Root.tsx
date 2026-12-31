import { Composition } from "remotion";
import { TesKoneksi } from "./TesKoneksi";
import tes from "./data/tes.json";

const FPS = 30;
const EKOR_DETIK = 0.6;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="TesKoneksi"
    component={TesKoneksi}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={Math.ceil((tes.durasiDetik + EKOR_DETIK) * FPS)}
    defaultProps={tes}
  />
);
