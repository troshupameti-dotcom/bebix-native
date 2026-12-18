import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { alpha, type Background } from "@/lib/admin/theme";
import { WEB_BASE_URL } from "@/lib/support";

/** Adresa e fotos së sfondit: rri te webi (jo në app), ndaj app-i s'rëndohet; pas herës së parë mbahet në telefon. */
export const backdropPhoto = (key: string, size: "p" | "t") => `${WEB_BASE_URL}/admin-bg/${key}-${size}.webp`;

/** Sfondi i panelit: njolla ngjyre (SVG, të njëjtat si CSS-i i webit) ose foto natyre me vel të errët. */
export const AdminBackdrop = memo(function AdminBackdrop({ bg, thumb = false }: { bg: Background; thumb?: boolean }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: bg.base }]}>
      {bg.blobs ? (
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <Defs>
            {bg.blobs.map((b, i) => (
              <RadialGradient key={i} id={`${bg.key}${thumb ? "t" : ""}${i}`} gradientUnits="userSpaceOnUse" cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fx={b.x} fy={b.y}>
                <Stop offset="0" stopColor={b.color} stopOpacity={1} />
                <Stop offset="1" stopColor={b.color} stopOpacity={0} />
              </RadialGradient>
            ))}
          </Defs>
          {/* Te CSS-i njolla e parë është sipër; te SVG-ja ajo e fundit. */}
          {bg.blobs.map((_, i) => bg.blobs!.length - 1 - i).map((i) => (
            <Rect key={i} x="0" y="0" width="100" height="100" fill={`url(#${bg.key}${thumb ? "t" : ""}${i})`} />
          ))}
        </Svg>
      ) : null}
      {bg.photo ? (
        <>
          <Image source={{ uri: backdropPhoto(bg.key, thumb ? "t" : "p") }} style={StyleSheet.absoluteFill} contentFit="cover" transition={thumb ? 0 : 250} cachePolicy="disk" />
          {thumb ? null : <View style={[StyleSheet.absoluteFill, { backgroundColor: alpha(bg.base, (bg.veil ?? 0.34) + 0.08) }]} />}
        </>
      ) : null}
    </View>
  );
});
