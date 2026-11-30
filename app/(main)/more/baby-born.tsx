import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackButton, goBackOr } from "@/components/ui/BackButton";
import { BirthDateForm } from "@/components/learn/BirthDateForm";
import { useToday } from "@/lib/learn/useToday";

/** Më Shumë → "Bebja lindi": kurdo gjatë shtatzënisë (shpesh lind më herët), me datën e lindjes. */
export default function BabyBornScreen() {
  const today = useToday();
  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-2">
        <BackButton fallback="/(main)/more" />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}>
        <BirthDateForm today={today} onSaved={() => goBackOr("/(main)/more")} />
      </ScrollView>
    </SafeAreaView>
  );
}
