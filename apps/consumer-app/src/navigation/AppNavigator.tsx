import React, { useEffect, useState, useRef, ReactNode } from "react";
import { View, BackHandler } from "react-native";
import { MotiView } from "moti";
import { Easing } from "react-native-reanimated";
import { NavContext, ScreenName, Route, Nav, TAB_SCREENS } from "./nav-context";
import { useAuth } from "../lib/auth-context";
import { SplashScreen } from "../screens/SplashScreen";
import { OnboardingScreen } from "../screens/onboarding/OnboardingScreen";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { SignupScreen } from "../screens/auth/SignupScreen";
import { VerifyEmailScreen } from "../screens/auth/VerifyEmailScreen";
import { ForgotPasswordScreen } from "../screens/auth/ForgotPasswordScreen";
import { ResetPasswordScreen } from "../screens/auth/ResetPasswordScreen";
import { HomeScreen } from "../screens/home/HomeScreen";
import { CartScreen } from "../screens/cart/CartScreen";
import { CheckoutScreen } from "../screens/checkout/CheckoutScreen";
import { OrdersScreen } from "../screens/orders/OrdersScreen";
import { TrackOrderScreen } from "../screens/orders/TrackOrderScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { SettingsScreen } from "../screens/settings/SettingsScreen";
import { NotificationsScreen } from "../screens/notifications/NotificationsScreen";
import { TabBar, TAB_BAR_SPACE } from "../components/ui/TabBar";
import { LocationProvider } from "../hooks/useLocation";
import { SearchScreen } from "../screens/search/SearchScreen";
import { getPref, setPref } from "../lib/prefs";
import { ProductDetailScreen } from "../screens/product/ProductDetailsScreen";
import { StoreDetailScreen } from "../screens/store/StoreDetailScreen";
import { MarketsScreen } from "../screens/markets/MarketsScreen";
import { MarketDetailScreen } from "../screens/markets/MarketDetailScreen";
import { MyOffersScreen } from "../screens/offers/MyOffersScreen";

let nextRouteID = 1;

/** Tab roots drawn by older screens that don't leave room for the tab bar themselves. */
const PAD_FOR_TABS: ScreenName[] = ["orders", "cart", "profile"];

/**
 * Cross-fade + rise wrapper for a screen swap. Keyed by routeKey so Moti
 * remounts (and replays its entrance animation) every time the route
 * changes — this app uses a custom stack instead of react-navigation, so
 * there's no navigator-level transition to hook into otherwise.
 */
function Transition({
  routeKey,
  children,
}: {
  routeKey: string;
  children: ReactNode;
}) {
  return (
    <MotiView
      key={routeKey}
      style={{ flex: 1 }}
      from={{ opacity: 0, translateY: 14 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        type: "timing",
        duration: 320,
        easing: Easing.out(Easing.cubic),
      }}
    >
      {children}
    </MotiView>
  );
}

const SCREENS: Record<ScreenName, (p: any) => ReactNode> = {
  home: () => <HomeScreen />,
  cart: () => <CartScreen />,
  checkout: () => <CheckoutScreen />,
  orders: () => <OrdersScreen />,
  track: (p) => <TrackOrderScreen reference={p?.reference} />,
  profile: () => <ProfileScreen />,
  settings: () => <SettingsScreen />,
  notifications: () => <NotificationsScreen />,
  product: (p) => <ProductDetailScreen product={p?.product} />,
  offers: () => <MyOffersScreen />,
  store: (p) => <StoreDetailScreen store={p?.store} />,
  markets: () => <MarketsScreen />,
  search: (p) => <SearchScreen q={p?.q} voice={p?.voice} />,
  marketDetail: (p) => <MarketDetailScreen market={p?.market} />,
};

export function AppNavigator() {
  const { isAuthenticated, isRestoring } = useAuth();
  const [phase, setPhase] = useState<"splash" | "onboarding" | "auth">(
    "splash",
  );
  const [splashTimerDone, setSplashTimerDone] = useState(false);
  const [authScreen, setAuthScreen] = useState<
    "login" | "signup" | "verify" | "forgot" | "reset"
  >("login");
  const [pendingEmail, setPendingEmail] = useState("");
  const [stack, setStack] = useState<Route[]>([{ id: 0, name: "home" }]);

  // Hold on the splash screen until both the brand-hold timer AND the
  // session restore check have finished, so a returning user never sees a
  // flash of the login screen before restoreSession resolves them in.
  // Onboarding is shown once per install, not on every launch.
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  useEffect(() => {
    getPref("onboarded").then((v) => setOnboarded(v === "1"));
  }, []);

  useEffect(() => {
    if (phase === "splash" && splashTimerDone && !isRestoring && onboarded !== null) {
      setPhase(onboarded ? "auth" : "onboarding");
    }
  }, [phase, splashTimerDone, isRestoring, onboarded]);

  // Android back: step back through the auth screens, then the app's own
  // stack, then from any tab to Home; only from Home does it leave the app.
  const backRef = useRef<() => boolean>(() => false);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => backRef.current());
    return () => sub.remove();
  }, []);

  // Every fresh signed-in session starts on Home, not wherever the last one ended.
  useEffect(() => {
    if (isAuthenticated) setStack([{ id: nextRouteID++, name: "home" }]);
  }, [isAuthenticated]);

  // The splash plays on every cold start, signed in or not, and holds until
  // the session check is done so nobody sees a flash of the login screen.
  if (!splashTimerDone || isRestoring) {
    backRef.current = () => false;
    return <SplashScreen onDone={() => setSplashTimerDone(true)} />;
  }

  if (!isAuthenticated) {
    backRef.current = () => {
      if (phase !== "auth") return false;
      if (authScreen === "verify") return setAuthScreen("signup"), true;
      if (authScreen === "reset") return setAuthScreen("forgot"), true;
      if (authScreen !== "login") return setAuthScreen("login"), true;
      return false;
    };
    if (phase === "splash") {
      return <SplashScreen onDone={() => setSplashTimerDone(true)} />;
    }
    if (phase === "onboarding")
      return (
        <Transition routeKey="onboarding">
          <OnboardingScreen
            onFinish={() => {
              setPref("onboarded", "1");
              setPhase("auth");
            }}
          />
        </Transition>
      );
    if (authScreen === "signup")
      return (
        <Transition routeKey="signup">
          <SignupScreen
            onGoToLogin={() => setAuthScreen("login")}
            onNeedsVerification={(e) => {
              setPendingEmail(e);
              setAuthScreen("verify");
            }}
          />
        </Transition>
      );
    if (authScreen === "verify")
      return (
        <Transition routeKey="verify">
          <VerifyEmailScreen
            email={pendingEmail}
            onBack={() => setAuthScreen("signup")}
          />
        </Transition>
      );
    if (authScreen === "forgot")
      return (
        <Transition routeKey="forgot">
          <ForgotPasswordScreen
            onBack={() => setAuthScreen("login")}
            onCodeSent={(e) => {
              setPendingEmail(e);
              setAuthScreen("reset");
            }}
          />
        </Transition>
      );
    if (authScreen === "reset")
      return (
        <Transition routeKey="reset">
          <ResetPasswordScreen
            email={pendingEmail}
            onBack={() => setAuthScreen("forgot")}
            onDone={() => setAuthScreen("login")}
          />
        </Transition>
      );
    return (
      <Transition routeKey="login">
        <LoginScreen
          onGoToSignup={() => setAuthScreen("signup")}
          onForgotPassword={() => setAuthScreen("forgot")}
        />
      </Transition>
    );
  }

  const current = stack[stack.length - 1];
  const nav: Nav = {
    current,
    canGoBack: stack.length > 1,
    push: (name, params) =>
      setStack((s) => [...s, { id: nextRouteID++, name, params }]),
    pop: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    reset: (name, params) => setStack([{ id: nextRouteID++, name, params }]),
  };
  backRef.current = () => {
    if (stack.length > 1) return nav.pop(), true;
    if (current.name !== "home") return nav.reset("home"), true;
    return false;
  };
  const isTab = TAB_SCREENS.includes(current.name) && stack.length === 1;

  const routeKey = `${current.name}:${current.id}`;

  return (
    <LocationProvider>
      <NavContext.Provider value={nav}>
        <View style={{ flex: 1, backgroundColor: "#F7F8F4" }}>
          <Transition routeKey={routeKey}>
            <View style={{ flex: 1, paddingBottom: isTab && PAD_FOR_TABS.includes(current.name) ? TAB_BAR_SPACE - 20 : 0 }}>
              {SCREENS[current.name](current.params)}
            </View>
          </Transition>
          {isTab && <TabBar />}
        </View>
      </NavContext.Provider>
    </LocationProvider>
  );
}
