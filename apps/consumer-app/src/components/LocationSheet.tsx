import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "moti";
import { Easing } from "react-native-reanimated";
import { useLocation } from "../hooks/useLocation";
import { Button } from "./ui/Button";
import { color, soft, space } from "../theme/tokens";

const AREAS = ["Ikeja", "Lekki", "Yaba", "Surulere", "Victoria Island", "Ajah", "Ikorodu", "Festac", "Onitsha"];

const PERKS = [
  "Vendors sorted by distance",
  "Your address filled in at checkout",
  "Never shared with vendors",
];

/**
 * Our own explainer, shown before the system permission prompt, so people
 * know why we ask. "Type my area instead" lets anyone skip GPS entirely.
 */
export function LocationSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const loc = useLocation();
  const insets = useSafeAreaInsets();
  const [typing, setTyping] = useState(false);
  const [area, setArea] = useState("");
  const [shown, setShown] = useState(visible);

  useEffect(() => {
    if (visible) {
      setShown(true);
      setTyping(false);
      setArea("");
    }
  }, [visible]);

  const blocked = loc.blocked;

  const allow = async () => {
    onClose();
    await loc.request();
  };

  const notNow = () => {
    loc.dismiss();
    onClose();
  };

  const useArea = (a: string) => {
    if (!a.trim()) return;
    loc.setManualArea(a);
    onClose();
  };

  return (
    <Modal visible={shown} transparent animationType="none" onRequestClose={notNow} statusBarTranslucent>
      <AnimatePresence onExitComplete={() => setShown(false)}>
        {visible && (
          <MotiView
            key="scrim"
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "timing", duration: 240 }}
            style={s.scrim}
          >
            <Pressable style={StyleSheet.absoluteFill} onPress={notNow} accessibilityLabel="Close" />
          </MotiView>
        )}
        {visible && (
          <MotiView
            key="sheet"
            from={{ translateY: 420, opacity: 0.6 }}
            animate={{ translateY: 0, opacity: 1 }}
            exit={{ translateY: 420, opacity: 0 }}
            transition={{ type: "timing", duration: 380, easing: Easing.out(Easing.cubic) }}
            style={s.sheetWrap}
            pointerEvents="box-none"
          >
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
              <View style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
                <View style={s.handle} />
                {typing ? (
                  <View style={{ alignSelf: "stretch" }}>
                    <Text style={s.title}>Where should we deliver?</Text>
                    <Text style={s.body}>Type your area. You can change it any time.</Text>
                    <View style={s.inputWrap}>
                      <Ionicons name="location-outline" size={20} color={color.textMuted} />
                      <TextInput
                        value={area}
                        onChangeText={setArea}
                        placeholder="e.g. Yaba, Lagos"
                        placeholderTextColor={color.textFaint}
                        style={s.input}
                        autoFocus
                        returnKeyType="done"
                        onSubmitEditing={() => useArea(area)}
                        accessibilityLabel="Your area"
                      />
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.areaRow} keyboardShouldPersistTaps="handled">
                      {AREAS.map((a) => (
                        <Pressable key={a} onPress={() => useArea(a)} style={s.areaChip} accessibilityRole="button">
                          <Text style={s.areaText}>{a}</Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                    <Button label="Use this area" onPress={() => useArea(area)} disabled={!area.trim()} style={{ marginTop: space.lg }} />
                    <Pressable onPress={() => setTyping(false)} style={s.textBtn} accessibilityRole="button">
                      <Text style={s.textBtnLabel}>Use my location instead</Text>
                    </Pressable>
                  </View>
                ) : (
                  <>
                    <View style={s.art}>
                      <MotiView
                        from={{ scale: 0.6, opacity: 0.6 }}
                        animate={{ scale: 1.45, opacity: 0 }}
                        transition={{ type: "timing", duration: 2200, loop: true, repeatReverse: false }}
                        style={s.ring}
                      />
                      <View style={s.ringInner} />
                      <Ionicons name="location" size={48} color={color.ink} />
                    </View>
                    <Text style={[s.title, { textAlign: "center" }]}>Find vendors near you</Text>
                    <Text style={[s.body, { textAlign: "center" }]}>
                      Woja uses your location to show the markets and vendors closest to you, and to
                      work out delivery to your door. We only use it while the app is open.
                    </Text>
                    <View style={s.perks}>
                      {PERKS.map((p) => (
                        <View key={p} style={s.perk}>
                          <Ionicons name="checkmark" size={17} color={color.limeText} />
                          <Text style={s.perkText}>{p}</Text>
                        </View>
                      ))}
                    </View>
                    {blocked ? (
                      <Button label="Open settings" onPress={() => { loc.openSettings(); onClose(); }} style={s.cta} />
                    ) : (
                      <Button label="Allow location" onPress={allow} style={s.cta} />
                    )}
                    <Button label="Type my area instead" variant="outline" onPress={() => setTyping(true)} style={{ alignSelf: "stretch", marginTop: 10 }} />
                    <Pressable onPress={notNow} style={s.textBtn} accessibilityRole="button">
                      <Text style={s.textBtnLabel}>Not now</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </KeyboardAvoidingView>
          </MotiView>
        )}
      </AnimatePresence>
    </Modal>
  );
}

const s = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(14,59,33,0.38)" },
  sheetWrap: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: color.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
    alignItems: "center",
    ...soft(6),
  },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: color.lineStrong, marginBottom: 18 },
  art: { width: 124, height: 124, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  ring: { position: "absolute", width: 124, height: 124, borderRadius: 62, backgroundColor: "#EAF6D6" },
  ringInner: { position: "absolute", width: 84, height: 84, borderRadius: 42, backgroundColor: "#DDF0BF" },
  title: { fontFamily: "Fredoka_600", fontSize: 25, lineHeight: 31, color: color.ink },
  body: { fontFamily: "Jakarta_400", fontSize: 15, lineHeight: 23, color: color.textMuted, marginTop: 8 },
  perks: { alignSelf: "stretch", marginTop: 18, padding: 14, borderRadius: 16, backgroundColor: color.panel, gap: 9 },
  perk: { flexDirection: "row", alignItems: "center", gap: 10 },
  perkText: { fontFamily: "Jakarta_500", fontSize: 13, color: "#2E4A37" },
  cta: { alignSelf: "stretch", marginTop: 20 },
  textBtn: { height: 46, alignItems: "center", justifyContent: "center", marginTop: 4, alignSelf: "center" },
  textBtnLabel: { fontFamily: "Jakarta_600", fontSize: 14, color: color.textMuted },
  inputWrap: {
    marginTop: 18,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: color.lime,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
  },
  input: { flex: 1, fontFamily: "Jakarta_500", fontSize: 16, color: color.text, padding: 0 },
  areaRow: { gap: 8, paddingTop: 12 },
  areaChip: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: color.limeSoft, justifyContent: "center" },
  areaText: { fontFamily: "Jakarta_600", fontSize: 13, color: color.ink },
});
