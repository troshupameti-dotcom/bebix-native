import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackButton, goBackOr } from "@/components/ui/BackButton";
import { DueDateForm } from "@/components/learn/DueDateForm";
import { useLearnDates } from "@/lib/learn/useLearnProgress";

/** Më Shumë → "Ndrysho datën e pritur": e njëjta rrotë si te "Mëso", nisur nga data e ruajtur. */
export default function DueDateScreen() {
  const { child, childId, today } = useLearnDates();
  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-2">
        <BackButton fallback="/(main)/more" />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}>
        <DueDateForm
          // Fëmija lexohet nga telefoni pak pas hapjes: rrota rinis nga data e ruajtur sapo të vijë.
          key={child.dueDate ?? "none"}
          childId={childId}
          initialDue={child.dueDate ?? null}
          today={today}
          showNote={false}
          onSaved={() => goBackOr("/(main)/more")}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
