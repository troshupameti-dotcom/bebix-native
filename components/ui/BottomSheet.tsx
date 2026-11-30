import { Modal, Pressable, View, ScrollView, useWindowDimensions } from "react-native";
import { MotiView } from "moti";
import { ReactNode } from "react";
import { useKeyboardInset } from "@/lib/ui/keyboard";
import { useThemeColors } from "@/lib/theme/useThemeColors";

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  maxHeightPct?: number;
};

/**
 * Reusable slide-up sheet — used for "add item" pickers, custom-entry
 * forms, and quick actions across the Baby module. One implementation,
 * shared everywhere, so the feel stays consistent.
 * Kur hapet tastiera, dritarja ngjitet mbi të dhe zvogëlohet sa duhet, që fusha ku shkruan të shihet gjithmonë.
 */
export function BottomSheet({ visible, onClose, children, maxHeightPct = 80 }: BottomSheetProps) {
  const { ref, inset: keyboard, onLayout } = useKeyboardInset();
  const { height: windowHeight } = useWindowDimensions();
  const maxHeight = Math.max(200, (windowHeight * maxHeightPct) / 100 - keyboard);
  const theme = useThemeColors();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View ref={ref} onLayout={onLayout} className="flex-1 justify-end" style={{ paddingBottom: keyboard }}>
        <Pressable className="absolute inset-0 bg-black/40" onPress={onClose} />
        <MotiView
          from={{ translateY: 420 }}
          animate={{ translateY: visible ? 0 : 420 }}
          transition={{ type: "timing", duration: 320 }}
          className="rounded-t-3xl bg-cream px-5 pt-3"
          // MotiView s'është i regjistruar te NativeWind: pa këto vlera edhe si `style`, në web dritarja dilte pa sfond
          // dhe pa hapësira anash. Janë të njëjtat vlera si klasat, ndaj në telefon s'ndryshon asgjë.
          style={{
            backgroundColor: theme.cream,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: keyboard ? 16 : 34,
            maxHeight,
          }}
        >
          <View className="mb-3 h-1 w-10 self-center rounded-full bg-ink/15" />
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </MotiView>
      </View>
    </Modal>
  );
}
