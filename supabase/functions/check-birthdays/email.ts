/**
 * Email-i i urimit për ditëlindjen e bebes (vendimi i Metit, 1 dhjetor 2026): një urim i ngrohtë dhe dhurata e
 * dukshme (20% zbritje këtë javë për porositë mbi 20 €). Dhurata e fshehtë që shkon me porosinë S'përmendet.
 * Pa importe, që të provohet edhe jashtë Deno-s.
 */
const SITE = "https://www.bebix.store";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

export function birthdayEmail(opts: { name: string; years: number; lang?: "sq" | "en" }): { subject: string; html: string } {
  const en = opts.lang === "en";
  const name = esc(opts.name.trim() || (en ? "your little one" : "bebja"));
  const years = Math.max(1, Math.floor(opts.years));

  const subject = en ? `Happy birthday, ${opts.name.trim() || "little one"}! 🎂` : `Gëzuar ditëlindjen, ${opts.name.trim() || "e vogla"}! 🎂`;
  const title = en ? `Happy birthday number ${years}, ${name}!` : `Gëzuar ditëlindjen e ${years}, ${name}!`;
  const intro = en
    ? years === 1
      ? "One year ago today, the world became a little more beautiful."
      : `${years} years ago today, the world became a little more beautiful.`
    : years === 1
      ? "Sot, para një viti, bota u bë pak më e bukur."
      : `Sot, para ${years} vitesh, bota u bë pak më e bukur.`;
  const body = en
    ? "Every smile, every first step and every sleepless night brought you here. From all of us at TROA, with love: may this year be full of love, health and little discoveries that fill your home with joy."
    : "Çdo buzëqeshje, çdo hap i parë dhe çdo natë pa gjumë ju solli deri këtu. TROA ju uron nga zemra: qoftë ky vit plot dashuri, shëndet dhe zbulime të vogla që e mbushin shtëpinë me gaz.";
  const giftTitle = en ? "A birthday gift from TROA" : "Një dhuratë ditëlindjeje nga TROA";
  const giftBody = en
    ? "This week, every order over €20 is <b>20% off</b>. Just sign in with this account in the app or on the website: the discount appears by itself at checkout."
    : "Këtë javë, çdo porosi mbi 20 € ka <b>20% zbritje</b>. Mjafton të hysh me këtë llogari në app ose në web: zbritja del vetë te arka.";
  const cta = en ? "Open the shop" : "Hap dyqanin";
  const sign = en ? "With love,<br>the TROA family" : "Me dashuri,<br>familja TROA";
  const footer = en
    ? "You're receiving this once a year because your baby's birthday is saved in TROA."
    : "E merr këtë urim një herë në vit, sepse ditëlindja e bebes është ruajtur te TROA.";

  const html = `<!doctype html>
<html lang="${en ? "en" : "sq"}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#FBF6EE;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2C271F;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF6EE;padding:28px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border-radius:28px;overflow:hidden;">
        <tr><td style="background:linear-gradient(135deg,#F6DCE7,#F3E4C8);background-color:#F6DCE7;padding:36px 28px 28px;text-align:center;">
          <div style="font-size:56px;line-height:1;">🎂</div>
          <div style="margin-top:6px;font-size:13px;letter-spacing:3px;color:#9E2C5B;font-weight:700;">TROA</div>
          <h1 style="margin:14px 0 0;font-size:26px;line-height:1.25;color:#2C271F;">${title}</h1>
        </td></tr>
        <tr><td style="padding:26px 28px 6px;font-size:16px;line-height:1.6;">
          <p style="margin:0 0 12px;font-weight:600;color:#9E2C5B;">${intro}</p>
          <p style="margin:0;">${body}</p>
        </td></tr>
        <tr><td style="padding:18px 28px 4px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF4EC;border-radius:20px;">
            <tr><td style="padding:18px 20px;font-size:15px;line-height:1.55;">
              <div style="font-weight:700;color:#B23A1C;margin-bottom:6px;">🎁 ${giftTitle}</div>
              <div>${giftBody}</div>
            </td></tr>
          </table>
        </td></tr>
        <tr><td align="center" style="padding:22px 28px 8px;">
          <a href="${SITE}/${en ? "en" : "sq"}/shop" style="display:inline-block;background:#2C271F;color:#FBF6EE;text-decoration:none;font-weight:700;font-size:15px;padding:14px 28px;border-radius:999px;">${cta}</a>
        </td></tr>
        <tr><td style="padding:18px 28px 28px;font-size:15px;line-height:1.5;color:#5C6670;text-align:center;">${sign}</td></tr>
      </table>
      <p style="max-width:520px;margin:14px auto 0;font-size:12px;line-height:1.5;color:#8A8F95;text-align:center;">${footer}</p>
    </td></tr>
  </table>
</body>
</html>`;
  return { subject, html };
}
