/**
 * Sinjali "diçka u shtua në shportë". `addToCart` te AppStateContext e lajmëron, dhe `CartAddedHost` hap
 * karrocën që tërheq shportën anësore. Kështu del kudo ku shtohet në shportë (produkti, kartat te Bebi), pa e
 * shtuar veç e veç në çdo ekran. "Bli tani" dhe "Porosit përsëri" hapin vetë faqen e shportës, ndaj s'e lajmërojnë.
 */
type Listener = () => void;

const listeners = new Set<Listener>();

export function announceCartAdded(): void {
  for (const l of listeners) l();
}

export function onCartAdded(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
