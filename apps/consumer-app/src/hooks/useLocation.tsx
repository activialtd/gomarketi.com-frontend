import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { Linking, Platform } from "react-native";
import * as Location from "expo-location";
import { getJSONPref, setJSONPref, getPref, setPref } from "../lib/prefs";

/**
 * - unknown: still reading the saved permission (first few ms only)
 * - ask:     never asked — show our own explainer before the system prompt
 * - locating: permission granted, fetching a fix
 * - ready:   we have a place to show (GPS or one the user typed)
 * - denied:  the user said no, or location is off; they can still type an area
 */
export type LocationStatus = "unknown" | "ask" | "locating" | "ready" | "denied";

export type LocationState = {
  status: LocationStatus;
  city: string | null;
  region: string | null;
  /** Best-effort street-level address, for pre-filling delivery. */
  address: string | null;
  coords: { latitude: number; longitude: number } | null;
  /** The place came from the user typing it, not from GPS. */
  manual: boolean;
  /** The user tapped "Not now" on our explainer. */
  dismissed: boolean;
  /** Permission was refused for good: only the phone's Settings can change it. */
  blocked: boolean;
};

type Ctx = LocationState & {
  /** Show the system prompt (after our explainer) and fetch a fix. */
  request: () => Promise<void>;
  /** Use an area the user typed instead of GPS. */
  setManualArea: (area: string) => void;
  dismiss: () => void;
  openSettings: () => void;
};

const LocationContext = createContext<Ctx | null>(null);
const FIX_TIMEOUT_MS = 8000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

const EMPTY: LocationState = {
  status: "unknown",
  city: null,
  region: null,
  address: null,
  coords: null,
  manual: false,
  dismissed: false,
  blocked: false,
};

export function LocationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LocationState>(EMPTY);

  // A fix can hang forever on Android when location services are off or
  // there is no GPS signal, which is what left the old header stuck on
  // "Locating…". So: last known position first (instant), then a fresh fix
  // capped at FIX_TIMEOUT_MS, and whatever we have by then is the answer.
  const locate = useCallback(async () => {
    setState((s) => ({ ...s, status: "locating" }));
    try {
      let enabled = await Location.hasServicesEnabledAsync().catch(() => true);
      if (!enabled && Platform.OS === "android") {
        // Android can switch location on from a system dialog, no Settings trip.
        enabled = await Location.enableNetworkProviderAsync()
          .then(() => true)
          .catch(() => false);
      }
      if (!enabled) {
        setState((s) => ({ ...s, status: s.city ? "ready" : "denied" }));
        return;
      }
      const last = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60_000 }).catch(() => null);
      const fresh = await withTimeout(
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null),
        FIX_TIMEOUT_MS,
      );
      const pos = fresh ?? last;
      if (!pos) {
        setState((s) => ({ ...s, status: s.city ? "ready" : "denied" }));
        return;
      }
      const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      let city: string | null = null;
      let region: string | null = null;
      let address: string | null = null;
      const geo = await withTimeout(Location.reverseGeocodeAsync(coords).catch(() => []), 5000);
      const g = geo?.[0];
      if (g) {
        city = g.city ?? g.subregion ?? g.district ?? null;
        region = g.region ?? g.country ?? null;
        const street = g.name ?? g.street ?? null;
        address = [street, city, region].filter(Boolean).join(", ") || null;
      }
      // Geocoding is rate-limited and sometimes just fails; the last name we
      // resolved is a far better label than a generic one.
      if (city) setPref("location.lastCity", city);
      const fallback = city ?? region ?? (await getPref("location.lastCity")) ?? "Current location";
      setState((s) => ({
        ...s,
        status: "ready",
        coords,
        city: fallback,
        region,
        address,
        manual: false,
      }));
    } catch {
      setState((s) => ({ ...s, status: s.city ? "ready" : "denied" }));
    }
  }, []);

  // On launch: never pop the system prompt by ourselves. If permission was
  // already granted, locate quietly; if it was never asked, wait for the
  // explainer sheet; if refused, fall back to a typed area if there is one.
  useEffect(() => {
    let alive = true;
    (async () => {
      const [perm, manual, dismissed] = await Promise.all([
        Location.getForegroundPermissionsAsync().catch(() => null),
        getJSONPref<{ city: string } | null>("location.manual", null),
        getPref("location.dismissed"),
      ]);
      if (!alive) return;
      const base = {
        ...EMPTY,
        dismissed: dismissed === "1",
        city: manual?.city ?? null,
        manual: !!manual,
      };
      if (perm?.status === "granted" && !manual) {
        setState({ ...base, status: "locating" });
        locate();
      } else if (manual) {
        setState({ ...base, status: "ready" });
      } else if (perm?.status === "denied" && !perm.canAskAgain) {
        setState({ ...base, status: "denied", blocked: true });
      } else {
        setState({ ...base, status: perm?.status === "denied" ? "denied" : "ask" });
      }
    })();
    return () => {
      alive = false;
    };
  }, [locate]);

  const request = useCallback(async () => {
    const perm = await Location.requestForegroundPermissionsAsync().catch(() => null);
    if (perm?.status === "granted") {
      await setJSONPref("location.manual", null);
      setState((s) => ({ ...s, blocked: false }));
      await locate();
    } else {
      setState((s) => ({ ...s, status: s.city ? "ready" : "denied", blocked: perm ? !perm.canAskAgain : s.blocked }));
    }
  }, [locate]);

  const setManualArea = useCallback((area: string) => {
    const city = area.trim();
    if (!city) return;
    setJSONPref("location.manual", { city });
    setState((s) => ({ ...s, status: "ready", city, region: null, address: null, coords: null, manual: true }));
  }, []);

  const dismiss = useCallback(() => {
    setPref("location.dismissed", "1");
    setState((s) => ({ ...s, dismissed: true, status: s.status === "ask" ? "denied" : s.status }));
  }, []);

  const openSettings = useCallback(() => {
    if (Platform.OS === "ios") Linking.openURL("app-settings:");
    else Linking.openSettings();
  }, []);

  const value = useMemo(
    () => ({ ...state, request, setManualArea, dismiss, openSettings }),
    [state, request, setManualArea, dismiss, openSettings],
  );
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation(): Ctx {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocation must be used inside LocationProvider");
  return ctx;
}
