import { Linking } from "react-native";
import * as WebBrowser from "expo-web-browser";

/** Sa pritet adresa e kthimit pasi shfletuesi u raportua i mbyllur. */
export const LATE_REDIRECT_MS = 2500;

/**
 * Hap hyrjen në shfletues dhe kthen adresën e kthimit, ose `null` kur përdoruesi e mbylli.
 *
 * Në Android `openAuthSessionAsync` e quan "dismiss" çdo rikthim te app-i. Kur ky sinjal vjen para adresës
 * `bebix://auth/callback#…`, hyrja e suksesshme humbiste pa asnjë mesazh (26 dhjetor). Prandaj adresa dëgjohet
 * edhe këtu, dhe pas mbylljes pritet edhe pak para se të merret si anulim.
 */
export async function openAuthSession(url: string, returnUrl: string): Promise<string | null> {
  let resolveUrl: (url: string) => void = () => {};
  const redirected = new Promise<string>((resolve) => {
    resolveUrl = resolve;
  });
  const subscription = Linking.addEventListener("url", (event) => {
    if (event.url.startsWith(returnUrl)) resolveUrl(event.url);
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await WebBrowser.openAuthSessionAsync(url, returnUrl);
    if (result.type === "success" && result.url) return result.url;
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), LATE_REDIRECT_MS);
    });
    return await Promise.race([redirected, timeout]);
  } finally {
    clearTimeout(timer);
    subscription.remove();
  }
}
