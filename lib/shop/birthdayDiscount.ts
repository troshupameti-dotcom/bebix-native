import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

/**
 * Dhurata e ditëlindjes së bebes te arka: 20% e produkteve, kur kalojnë 20 €, gjatë javës së ditëlindjes, një herë.
 * Shuma e vërtetë llogaritet NË SERVER (`place_order_core`, migrimi 20261202090000_birthday_discount.sql); këtu vetëm
 * tregohet para konfirmimit, që ajo që shihet të jetë ajo që paguhet. Dhurata e fshehtë s'përmendet askund.
 */
export type BirthdayOffer = { percent: number; minSubtotal: number; childName: string | null; endsOn: string | null };

/** Oferta e tanishme, ose null (s'ka ditëlindje këtë javë, është përdorur, mysafir, ose migrimi s'është ekzekutuar). */
export async function fetchBirthdayOffer(): Promise<BirthdayOffer | null> {
  try {
    const { data, error } = await supabase.rpc("my_birthday_discount");
    const o = data as { eligible?: unknown; percent?: unknown; min_subtotal?: unknown; child_name?: unknown; ends_on?: unknown } | null;
    if (error || !o || o.eligible !== true) return null;
    const percent = Number(o.percent);
    const minSubtotal = Number(o.min_subtotal);
    if (!Number.isFinite(percent) || percent <= 0 || percent > 50 || !Number.isFinite(minSubtotal)) return null;
    return {
      percent,
      minSubtotal,
      childName: typeof o.child_name === "string" && o.child_name.trim() ? o.child_name.trim() : null,
      endsOn: typeof o.ends_on === "string" ? o.ends_on : null,
    };
  } catch {
    return null;
  }
}

/** Sa zbritet nga produktet (si te serveri: mbi pragun, e rrumbullakosur në cent). */
export function birthdayDiscountAmount(subtotal: number, offer: BirthdayOffer | null): number {
  if (!offer || !(subtotal > offer.minSubtotal)) return 0;
  return Math.round(subtotal * offer.percent) / 100;
}

/** Për arkën: oferta merret një herë kur hapet (vetëm me llogari). */
export function useBirthdayOffer(enabled: boolean): BirthdayOffer | null {
  const [offer, setOffer] = useState<BirthdayOffer | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void fetchBirthdayOffer().then((o) => alive && setOffer(o));
    return () => {
      alive = false;
    };
  }, [enabled]);
  return enabled ? offer : null;
}
