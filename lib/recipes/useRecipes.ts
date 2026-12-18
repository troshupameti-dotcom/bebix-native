import { useCallback, useEffect, useMemo, useState } from "react";
import { cachedRecipes, loadRecipes, recipesFor, type RecipeIndex } from "@/lib/recipes/api";
import type { RecipeAudience } from "@/lib/recipes/types";
import { useFoodBans, withoutBanned } from "@/lib/recipes/bans";
import { childAllergens } from "@/lib/recipes/catalog";
import { localizeRecipe, useContentLang } from "@/lib/i18n/content";
import { useOptionalAppState } from "@/lib/state/AppStateContext";

let loadedOnce = false;
let pending: Promise<RecipeIndex> | null = null;

/** Një kërkesë e vetme edhe kur lista hapet njëkohësisht nga disa vende (faqja e bebit, lista, receta). */
function fetchIndex(): Promise<RecipeIndex> {
  pending ??= loadRecipes()
    .catch(() => cachedRecipes())
    .finally(() => {
      loadedOnce = true;
      pending = null;
    });
  return pending;
}

/**
 * Recetat: menjëherë ato të njohura (edhe ato të app-it), pastaj të freskëtat nga baza (një herë për hapje).
 * Si parazgjedhje vetëm ato për bebin (lista, plani, ngrirja, blerjet); faqja e recetës kërkon "all".
 */
export function useRecipes(
  audience: RecipeAudience | "all" = "baby",
): RecipeIndex & { loading: boolean; refreshing: boolean; refresh: () => Promise<void> } {
  const [index, setIndex] = useState<RecipeIndex>(cachedRecipes);
  const [loading, setLoading] = useState(!loadedOnce);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (loadedOnce) return;
    let alive = true;
    void fetchIndex().then((next) => {
      if (!alive) return;
      setIndex(next);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  /** Tërheqja poshtë te lista: merr recetat sërish nga baza. */
  const refresh = useCallback(async () => {
    setRefreshing(true);
    const next = await fetchIndex();
    setIndex(next);
    setRefreshing(false);
  }, []);

  // Ndalimet: alergjenët dhe ushqimet e ndaluara + alergjitë e profilit të bebit. Recetat që i përmendin s'dalin
  // askund (lista, plani, propozimet, ngrirja, blerjet), jo vetëm me paralajmërim.
  const { bans } = useFoodBans();
  const app = useOptionalAppState();
  const allergyText = [app?.state.profile.allergies, app?.state.baby.medicalInfo?.find((m) => m.key === "allergies")?.value].filter(Boolean).join(", ");
  const bannedAllergens = useMemo(() => [...new Set([...bans.allergens, ...childAllergens(allergyText)])], [bans.allergens, allergyText]);

  const lang = useContentLang();
  const recipes = useMemo(
    () =>
      withoutBanned(audience === "all" ? index.recipes : recipesFor(index.recipes, audience), bannedAllergens, bans.foods).map((r) => localizeRecipe(r, lang)),
    [index.recipes, audience, bannedAllergens, bans.foods, lang],
  );
  return { ...index, recipes, loading, refreshing, refresh };
}

export function __resetRecipeIndexForTests() {
  loadedOnce = false;
  pending = null;
}
