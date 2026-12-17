import React, { useState } from "react";
import { View, Image, StyleSheet, ImageStyle, StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { color } from "../../theme/tokens";

/**
 * A remote image that fades in once loaded, over a soft placeholder, and
 * falls back to an icon if the URL is missing or broken — a card never
 * shows an empty grey hole or a flash of nothing.
 */
export function SmoothImage({
  uri,
  style,
  fallbackIcon = "image-outline",
  resizeMode = "cover",
  background = color.panel,
}: {
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  fallbackIcon?: keyof typeof Ionicons.glyphMap;
  resizeMode?: "cover" | "contain";
  background?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const o = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: o.value }));
  const show = !!uri && !failed;

  return (
    <View style={[s.wrap, { backgroundColor: background }, style]}>
      {!show || !loaded ? (
        <Ionicons name={fallbackIcon} size={28} color={color.textFaint} style={s.icon} />
      ) : null}
      {show && (
        <Animated.View style={[StyleSheet.absoluteFill, fade]}>
          <Image
            source={{ uri: uri! }}
            style={StyleSheet.absoluteFill as StyleProp<ImageStyle>}
            resizeMode={resizeMode}
            onLoad={() => {
              setLoaded(true);
              o.value = withTiming(1, { duration: 260 });
            }}
            onError={() => setFailed(true)}
          />
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { overflow: "hidden", alignItems: "center", justifyContent: "center" },
  icon: { position: "absolute" },
});
