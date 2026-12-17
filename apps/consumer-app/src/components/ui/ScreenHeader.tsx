import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNav } from "../../navigation/nav-context";
import { color, space, HIT, soft } from "../../theme/tokens";

export function ScreenHeader({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) {
  const { pop, canGoBack } = useNav();
  return (
    <View style={s.bar}>
      {canGoBack ? (
        <Pressable
          onPress={pop}
          hitSlop={HIT}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <View style={s.back}>
            <Ionicons name="chevron-back" size={22} color={color.ink} />
          </View>
        </Pressable>
      ) : (
        <View style={{ width: 44 }} />
      )}
      <Text style={s.title} accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
      <View style={s.right}>{right}</View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space.gutter,
    paddingVertical: space.md,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: color.card,
    ...soft(1),
    alignItems: "center",
    justifyContent: "center",
  },
  title: { flex: 1, textAlign: "center", marginHorizontal: 8, fontFamily: "Fredoka_600", fontSize: 19, color: color.ink },
  right: { width: 44, alignItems: "flex-end" },
});
