import React, { useEffect } from "react";
import { View, StyleSheet, ViewStyle, StyleProp, LayoutChangeEvent } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { color } from "../../theme/tokens";

/** One soft shimmering block. Give it a size and a radius through `style`. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const x = useSharedValue(0);
  const [w, setW] = React.useState(0);

  useEffect(() => {
    x.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.linear }), -1, false);
  }, []);

  const sweep = useAnimatedStyle(() => ({
    transform: [{ translateX: -w + x.value * w * 2 }],
  }));

  return (
    <View
      style={[s.base, style]}
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {w > 0 && (
        <Animated.View style={[StyleSheet.absoluteFill, sweep]}>
          <LinearGradient
            colors={[color.skeleton, color.skeletonHi, color.skeleton]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
}

/** Placeholder with the exact shape of a ProductCard. */
export function ProductCardSkeleton({ width }: { width: number }) {
  return (
    <View style={[s.card, { width }]}>
      <Skeleton style={{ width: "100%", aspectRatio: 1, borderRadius: 14 }} />
      <Skeleton style={{ height: 12, width: "80%", borderRadius: 6, marginTop: 12, marginHorizontal: 4 }} />
      <Skeleton style={{ height: 10, width: "45%", borderRadius: 5, marginTop: 8, marginHorizontal: 4 }} />
      <Skeleton style={{ height: 16, width: "55%", borderRadius: 8, marginTop: 12, marginHorizontal: 4, marginBottom: 6 }} />
    </View>
  );
}

/** Placeholder for a vendor or market row. */
export function RowSkeleton() {
  return (
    <View style={s.row}>
      <Skeleton style={{ width: 52, height: 52, borderRadius: 16 }} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skeleton style={{ height: 13, width: "60%", borderRadius: 6 }} />
        <Skeleton style={{ height: 10, width: "40%", borderRadius: 5 }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  base: { backgroundColor: color.skeleton, overflow: "hidden" },
  card: { borderRadius: 20, backgroundColor: color.card, padding: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: color.card,
  },
});
