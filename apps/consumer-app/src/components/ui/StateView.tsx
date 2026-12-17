import React from "react";
import { View, Text, Image, Pressable, StyleSheet, ViewStyle, StyleProp } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { friendlyError } from "../../lib/api-client";
import { Button } from "./Button";
import { color, space } from "../../theme/tokens";

const BASKET = require("../../../assets/basket.png");

/** "Nothing here" — the basket, a plain sentence, and something to do next. */
export function EmptyState({
  title,
  message,
  chips,
  onChip,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  message?: string;
  chips?: string[];
  onChip?: (c: string) => void;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 320 }}
      style={[s.box, style]}
    >
      <Image source={BASKET} style={s.basket} accessibilityIgnoresInvertColors />
      <Text style={s.title}>{title}</Text>
      {!!message && <Text style={s.msg}>{message}</Text>}
      {!!chips?.length && (
        <View style={s.chips}>
          {chips.map((c) => (
            <Pressable key={c} onPress={() => onChip?.(c)} style={s.chip} accessibilityRole="button">
              <Text style={s.chipText}>{c}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {actionLabel && onAction && (
        <Button label={actionLabel} variant="outline" onPress={onAction} style={{ marginTop: space.lg }} />
      )}
    </MotiView>
  );
}

/** A failed load: what went wrong in plain words, and one way to retry. */
export function ErrorState({
  error,
  title,
  onRetry,
  style,
}: {
  error?: unknown;
  title?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const f = friendlyError(error);
  return (
    <MotiView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 320 }}
      style={[s.box, style]}
    >
      <View style={s.errIcon}>
        <Ionicons name={f.offline ? "cloud-offline-outline" : "alert-circle-outline"} size={30} color={color.danger} />
      </View>
      <Text style={s.title}>{f.offline ? f.title : title ?? f.title}</Text>
      <Text style={s.msg}>{f.message}</Text>
      {onRetry && <Button label="Try again" onPress={onRetry} style={{ marginTop: space.lg, minWidth: 160 }} />}
    </MotiView>
  );
}

const s = StyleSheet.create({
  box: {
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 22,
    borderRadius: 22,
    backgroundColor: color.card,
  },
  basket: { width: 76, height: 76 },
  errIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: color.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: "Fredoka_600", fontSize: 20, color: color.ink, marginTop: 12, textAlign: "center" },
  msg: {
    fontFamily: "Jakarta_400",
    fontSize: 14,
    lineHeight: 21,
    color: color.textMuted,
    marginTop: 6,
    textAlign: "center",
  },
  chips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 14 },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: color.limeSoft, justifyContent: "center" },
  chipText: { fontFamily: "Jakarta_600", fontSize: 13, color: color.ink },
});
