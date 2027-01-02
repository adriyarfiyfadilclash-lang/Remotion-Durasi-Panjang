import { Composition, Still } from "remotion";
import { TesKoneksi } from "./TesKoneksi";
import { LembarDekat, LembarSisi, LembarWarna } from "./tokoh/LembarTokoh";
import { PilihanBaju, UjiLatar } from "./tokoh/LembarUtama";
import { ArfiyBaju, ArfiyEkspresi, ArfiySisi } from "./tokoh/LembarArfiy";
import { LembarJam, LembarJamDekat } from "./tokoh/LembarJam";
import { Film, FPS_GAMBAR, LANGKAH } from "./film/Film";
import { Sampul } from "./film/Sampul";
import { StikArfiy, StikFinal, StikPemeran } from "./stik/Lembar";
import { KosongHewan, KosongHook, KosongOrang, KosongSiluet } from "./stik/kosong/LembarKosong";
import { FILM } from "./film/jamFilm";
import { FilmKosong } from "./stik/kosong/FilmKosong";
import { SampulKosong } from "./stik/kosong/Sampul";
import { FILM as KOSONG } from "./stik/kosong/film";
import { ContohSekolah } from "./stik/contoh/Sekolah";
import { KlipSekolah, KLIP } from "./stik/contoh/KlipSekolah";
import { LembarSekolah } from "./stik/contoh/LembarSekolah";
import tes from "./data/tes.json";

const FPS = 30;
const EKOR_DETIK = 0.6;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Jam" component={Film} width={1920} height={1080} fps={FPS_GAMBAR} durationInFrames={Math.ceil(FILM.total / LANGKAH)} defaultProps={{}} />
    <Composition id="Kosong" component={FilmKosong} width={1920} height={1080} fps={FPS_GAMBAR} durationInFrames={Math.ceil(KOSONG.total / LANGKAH)} defaultProps={{}} />
    <Still id="StikArfiy" component={StikArfiy} width={1920} height={1080} />
    <Still id="StikPemeran" component={StikPemeran} width={1920} height={1080} />
    <Still id="StikFinal" component={StikFinal} width={1920} height={1080} />
    <Still id="KosongOrang" component={KosongOrang} width={1920} height={1080} />
    <Still id="KosongHewan" component={KosongHewan} width={1920} height={1080} />
    <Still id="SampulKosong" component={SampulKosong} width={1920} height={1080} defaultProps={{}} />
    <Still id="ContohSekolah" component={ContohSekolah} width={1920} height={1080} />
    <Composition id="KlipSekolah" component={KlipSekolah} width={1920} height={1080} fps={KLIP.fps} durationInFrames={KLIP.n} defaultProps={{}} />
    <Still id="LembarSekolah" component={LembarSekolah} width={1920} height={1080} />
    <Still id="KosongHook" component={KosongHook} width={1920} height={1080} />
    <Still id="KosongSiluet" component={KosongSiluet} width={1920} height={1080} />
    <Still id="Sampul" component={Sampul} width={1920} height={1080} />
    <Composition
      id="TesKoneksi"
      component={TesKoneksi}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={Math.ceil((tes.durasiDetik + EKOR_DETIK) * FPS)}
      defaultProps={tes}
    />
    <Still
      id="LembarTokoh"
      component={LembarWarna}
      width={1920}
      height={1080}
    />
    <Still
      id="LembarSiluet"
      component={LembarWarna}
      width={1920}
      height={1080}
      defaultProps={{ siluet: true }}
    />
    <Still id="LembarSisi" component={LembarSisi} width={1920} height={1080} />
    <Still
      id="DekatTua"
      component={LembarDekat}
      width={1920}
      height={1080}
      defaultProps={{ dari: 0, judul: "Orang tua dan dewasa" }}
    />
    <Still
      id="DekatMuda"
      component={LembarDekat}
      width={1920}
      height={1080}
      defaultProps={{ dari: 4, judul: "Remaja dan anak" }}
    />
    <Still
      id="UtamaPria"
      component={PilihanBaju}
      width={1920}
      height={1080}
      defaultProps={{ siapa: "pria" as const }}
    />
    <Still
      id="UtamaWanita"
      component={PilihanBaju}
      width={1920}
      height={1080}
      defaultProps={{ siapa: "wanita" as const }}
    />
    <Still id="UtamaLatar" component={UjiLatar} width={1920} height={1080} />
    <Still id="ArfiySisi" component={ArfiySisi} width={1920} height={1080} />
    <Still
      id="ArfiyEkspresi"
      component={ArfiyEkspresi}
      width={1920}
      height={1080}
    />
    <Still id="ArfiyBaju" component={ArfiyBaju} width={1920} height={1080} />
    <Still id="LembarJam" component={LembarJam} width={1920} height={1080} />
    {[0, 5].map((d) => <Still key={d} id={`JamDekat${d}`} component={LembarJamDekat} width={1920} height={1080} defaultProps={{ dari: d, sampai: d ? 9 : 5 }} />)}
  </>
);
