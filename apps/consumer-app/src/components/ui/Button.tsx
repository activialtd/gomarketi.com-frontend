import React from "react";
import { Text, Pressable, ActivityIndicator, View, StyleSheet, ViewStyle, StyleProp } from "react-native";
import { color } from "../../theme/tokens";

/**
 * All visual styling lives on a plain inner View with STATIC styles —
 * nothing a wrapper can strip. Pressable only handles the touch.
 */
export function Button({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "outline";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const isDisabled = disabled || loading;
  const primary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={style}
    >
      {({ pressed }) => (
        <View
          style={[
            s.base,
            primary ? s.primary : s.secondary,
            primary && isDisabled && s.primaryDisabled,
            pressed && !isDisabled && s.pressed,
          ]}
        >
          {loading ? (
            <ActivityIndicator color={primary ? color.onInk : color.ink} />
          ) : (
            <Text style={[s.label, { color: primary ? color.onInk : color.text }]}>{label}</Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  primary: { backgroundColor: color.ink },
  primaryDisabled: { backgroundColor: "#A9BDB0" },
  secondary: { backgroundColor: color.card, borderWidth: 1.5, borderColor: color.line },
  pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
  label: { fontFamily: "Jakarta_600", fontSize: 16 },
});
