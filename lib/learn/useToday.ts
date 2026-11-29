import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/**
 * "Sot" për Mëson: ndërrohet në mesnatë, kur kthehesh te ekrani dhe kur app-i rihapet nga sfondi,
 * që java të mos mbetet e djeshmja. Ekrani rivizatohet vetëm kur ndërrohet dita.
 */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date());
  const refresh = useCallback(() => {
    const now = new Date();
    setToday((prev) => (sameDay(prev, now) ? prev : now));
  }, []);

  useFocusEffect(refresh);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") refresh();
    });
    const next = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 0, 0, 5);
    const timer = setTimeout(refresh, Math.max(1000, next.getTime() - Date.now()));
    return () => {
      sub.remove();
      clearTimeout(timer);
    };
  }, [today, refresh]);

  return today;
}
