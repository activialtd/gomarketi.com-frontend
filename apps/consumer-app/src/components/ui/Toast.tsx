import React, { createContext, useCallback, useContext, useRef, useState, ReactNode } from "react";
import { Text, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "moti";
import { color, soft } from "../../theme/tokens";

type ToastCtx = { show: (message: string, icon?: keyof typeof Ionicons.glyphMap) => void };
const Ctx = createContext<ToastCtx>({ show: () => {} });

/** A short, quiet confirmation at the top of the screen ("Added to cart"). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string; icon: keyof typeof Ionicons.glyphMap } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const show = useCallback<ToastCtx["show"]>((message, icon = "checkmark-circle") => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), message, icon });
    timer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  return (
    <Ctx.Provider value={{ show }}>
      {children}
      <View pointerEvents="none" style={[s.layer, { top: insets.top + 8 }]}>
        <AnimatePresence>
          {toast && (
            <MotiView
              key={toast.id}
              from={{ opacity: 0, translateY: -16, scale: 0.96 }}
              animate={{ opacity: 1, translateY: 0, scale: 1 }}
              exit={{ opacity: 0, translateY: -12 }}
              transition={{ type: "timing", duration: 240 }}
              style={s.toast}
              accessibilityLiveRegion="polite"
            >
              <Ionicons name={toast.icon} size={18} color={color.lime} />
              <Text style={s.text} numberOfLines={2}>
                {toast.message}
              </Text>
            </MotiView>
          )}
        </AnimatePresence>
      </View>
    </Ctx.Provider>
  );
}

export function useToast() {
  return useContext(Ctx);
}

const s = StyleSheet.create({
  layer: { position: "absolute", left: 16, right: 16, alignItems: "center" },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    maxWidth: "100%",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: color.ink,
    ...soft(5),
  },
  text: { flexShrink: 1, fontFamily: "Jakarta_600", fontSize: 14, color: color.onInk },
});
