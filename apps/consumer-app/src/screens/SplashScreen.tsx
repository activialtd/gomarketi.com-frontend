import React, { useEffect } from "react";
import { View, Text, Image, StyleSheet, useWindowDimensions } from "react-native";
import { MotiView } from "moti";
import { Easing } from "react-native-reanimated";
import { color } from "../theme/tokens";

const LOGO = require("../../assets/woja-logo.png");
// The native splash (assets/splash.png, "contain" on white) draws the logo
// at this share of the screen width. Matching it means the hand-over from
// the native splash to this one is invisible: same logo, same place.
const LOGO_SHARE = 751 / 1242;
const LOGO_ASPECT = 420 / 751;
const HOLD_MS = 2600;

/**
 * Brand hold. Picks up exactly where the native splash leaves off, then
 * lets the logo breathe while a soft glow and a quiet loader come in.
 */
export function SplashScreen({ onDone }: { onDone: () => void }) {
  const { width } = useWindowDimensions();
  const logoW = width * LOGO_SHARE;

  useEffect(() => {
    const t = setTimeout(onDone, HOLD_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={s.root}>
      <MotiView
        from={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "timing", duration: 1400, easing: Easing.out(Easing.cubic) }}
        style={[s.glow, { width: width * 1.1, height: width * 1.1, borderRadius: width * 0.55 }]}
      />
      <MotiView
        from={{ scale: 1 }}
        animate={{ scale: 1.035 }}
        transition={{
          type: "timing",
          duration: 1300,
          delay: 200,
          easing: Easing.inOut(Easing.sin),
          loop: true,
          repeatReverse: true,
        }}
      >
        <Image
          source={LOGO}
          style={{ width: logoW, height: logoW * LOGO_ASPECT }}
          resizeMode="contain"
          accessibilityLabel="Woja, enter the market"
        />
      </MotiView>

      <MotiView
        from={{ opacity: 0, translateY: 8 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 700, delay: 700 }}
        style={s.footer}
      >
        <View style={s.dots}>
          {[0, 1, 2].map((i) => (
            <MotiView
              key={i}
              from={{ opacity: 0.25, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "timing",
                duration: 600,
                delay: 900 + i * 180,
                loop: true,
                repeatReverse: true,
              }}
              style={s.dot}
            />
          ))}
        </View>
        <Text style={s.tag}>Every market in Lagos, in your pocket</Text>
      </MotiView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  glow: { position: "absolute", backgroundColor: "#F2F9E8" },
  footer: { position: "absolute", bottom: 90, alignItems: "center", gap: 14 },
  dots: { flexDirection: "row", gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: color.lime },
  tag: { fontFamily: "Jakarta_500", fontSize: 12, color: color.textMuted, letterSpacing: 0.2 },
});
