import { createContext, useContext } from "react";

export type ScreenName =
  | "home"
  | "cart"
  | "checkout"
  | "orders"
  | "track"
  | "profile"
  | "settings"
  | "notifications"
  | "product"
  | "store"
  | "markets"
  | "marketDetail"
  | "offers"
  | "search";

// Added 'id' here so the navigator can track unique stack entries
export type Route = {
  id: number;
  name: ScreenName;
  params?: Record<string, any>;
};

export type Nav = {
  push: (name: ScreenName, params?: Record<string, any>) => void;
  pop: () => void;
  reset: (name: ScreenName, params?: Record<string, any>) => void;
  current: Route;
  /** There is a screen under this one to go back to. */
  canGoBack: boolean;
};

export const NavContext = createContext<Nav | undefined>(undefined);

export function useNav() {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("useNav must be used inside AppNavigator");
  return ctx;
}

/** Screens that are tabs: reached from the tab bar, each the root of its stack. */
export const TAB_SCREENS: ScreenName[] = ["home", "markets", "orders", "cart", "profile"];
