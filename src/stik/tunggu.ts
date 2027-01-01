import { useCallback, useLayoutEffect, useRef } from "react";
import { continueRender, delayRender, useCurrentFrame } from "remotion";
/** Menahan pengambilan gambar sampai dunia 3D selesai digambar. */
export const useTungguDunia = () => {
  const frame = useCurrentFrame();
  // Tahan pengambilan gambar sampai dunia 3D selesai digambar untuk frame ini
  const tunggu = useRef<{ f: number; h: number } | null>(null);
  const sudah = useRef(-1);
  useLayoutEffect(() => {
    if (sudah.current === frame) return;
    const h = delayRender(`dunia frame ${frame}`);
    tunggu.current = { f: frame, h };
    return () => { if (tunggu.current?.h === h) { continueRender(h); tunggu.current = null; } };
  }, [frame]);
  const selesai = useCallback((f: number) => {
    sudah.current = f;
    if (tunggu.current && tunggu.current.f === f) { continueRender(tunggu.current.h); tunggu.current = null; }
  }, []);
  return selesai;
};
