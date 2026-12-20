import { View } from "react-native";
import { Stack, usePathname } from "expo-router";
import { LanguageToggle } from "@/components/ui/LanguageToggle";

export default function AuthLayout() {
  // Ekrani i vendit e ka vetë zgjedhjen e gjuhës.
  const pathname = usePathname();
  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />
      {pathname === "/region" ? null : <LanguageToggle />}
    </View>
  );
}