/**
 * Ku të çojë një njoftim kur prindi e prek.
 *
 * Më parë asnjë ekran s'e dëgjonte prekjen e njoftimit: "Koment i ri te
 * postimi yt" hapte app-in te faqja e parë, dhe prindi duhej ta gjente vetë.
 * `data` vjen nga serveri (notification_outbox.data + `key`).
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const BY_TYPE: Record<string, string> = {
  feeding: "/(main)/baby/feeding",
  diaper: "/(main)/baby/diaper",
  sleep: "/(main)/baby/sleep",
  // "A fjeti?": pyetja del te kreu i bebit.
  sleep_check: "/(main)/baby",
  medicine: "/(main)/baby/medical",
  vaccine: "/(main)/baby/vaccinations",
  growth: "/(main)/baby/growth",
  visit: "/(main)/baby/doctor-visit",
  milestone: "/(main)/baby",
  birthday: "/(main)/baby",
  weekly: "/(main)/baby",
  team: "/(main)/baby",
  shift: "/(main)/baby",
  // "Kujdesi për ty" u hoq (15 tetor): njoftimet e vjetra të tij hapin kreun.
  care: "/(main)/baby",
  offer: "/(main)/shop",
};

export function routeForNotification(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;

  if (typeof d.postId === "string" && UUID.test(d.postId)) return `/(main)/community/post/${d.postId}`;
  if (d.type === "message" && typeof d.conversationId === "string" && UUID.test(d.conversationId)) return `/(main)/community/chat/${d.conversationId}`;
  if (typeof d.orderId === "string" && UUID.test(d.orderId)) return "/(main)/shop/orders";
  // Kujtesa lokale e vaktit (plani i javës): hap recetën e vaktit.
  if (d.type === "meal" && typeof d.slug === "string" && /^[\p{L}0-9-]{1,80}$/u.test(d.slug)) return `/(main)/recipes/${d.slug}`;
  if (typeof d.type === "string" && BY_TYPE[d.type]) return BY_TYPE[d.type];
  if (typeof d.key === "string" && d.key.startsWith("shop_")) return "/(main)/shop";
  return null;
}
