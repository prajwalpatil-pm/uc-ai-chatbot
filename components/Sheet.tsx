"use client";
import { useEffect, useState } from "react";

export default function Sheet({ open, onClose, label, height = "min(92%, 780px)", children }: { open: boolean; onClose: () => void; label: string; height?: string; children: React.ReactNode }) {
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const [vp, setVp] = useState<{ h: number; top: number } | null>(null);

  useEffect(() => {
    if (open) { setMounted(true); setLeaving(false); }
    else if (mounted) { setLeaving(true); const t = setTimeout(() => { setMounted(false); setLeaving(false); }, 180); return () => clearTimeout(t); }
  }, [open]); // eslint-disable-line

  useEffect(() => {
    if (!mounted) return;
    document.body.style.overflow = "hidden";
    const vv = window.visualViewport;
    const upd = () => { if (vv && vv.height < window.innerHeight - 120) setVp({ h: vv.height, top: vv.offsetTop }); else setVp(null); };
    upd(); vv?.addEventListener("resize", upd); vv?.addEventListener("scroll", upd);
    return () => { document.body.style.overflow = ""; vv?.removeEventListener("resize", upd); vv?.removeEventListener("scroll", upd); };
  }, [mounted]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  if (!mounted) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-50 mx-auto max-w-[430px]" style={vp ? { height: vp.h, top: vp.top } : { height: "100dvh" }} role="dialog" aria-modal="true" aria-label={label}>
      <div onClick={onClose} className={`absolute inset-0 bg-ink/45 backdrop-blur-sm ${leaving ? "anim-fade-out" : "anim-fade-in"}`} />
      <section className={`absolute inset-x-0 bottom-0 flex max-h-full flex-col rounded-t-3xl border-t border-line bg-white shadow-2xl ${leaving ? "anim-sheet-out" : "anim-sheet-in"}`} style={{ height }}>
        <div className="flex justify-center pb-1 pt-2.5"><span className="h-1 w-10 rounded-full bg-line" /></div>
        {children}
      </section>
    </div>
  );
}
