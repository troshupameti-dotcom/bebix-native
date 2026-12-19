/** Një qelizë CSV: thonjëza kur duhen, dhe pa formula. */
export function csvEscape(v: string): string {
  // Teksti i prindit që nis me = + - @ do të ekzekutohej si formulë te Excel-i.
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  if (v.includes(",") || v.includes('"') || v.includes("\n")) return `"${v.replace(/"/g, '""')}"`;
  return v;
}
