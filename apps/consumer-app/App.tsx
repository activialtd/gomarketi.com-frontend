import React, { useEffect } from "react";
import { View, Image, StatusBar, useWindowDimensions } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/lib/auth-context";
import { CartProvider } from "./src/lib/cart-context";
import { OrdersProvider } from "./src/lib/orders-context";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { ErrorBoundary } from "./src/components/ErrorBoundary";
import { ToastProvider } from "./src/components/ui/Toast";
import { installGlobalErrorHandler } from "./src/lib/error-reporting";
import { useAppFonts } from "./src/hooks/useAppFonts";
import { color } from "./src/theme/tokens";

export default function App() {
  const fontsLoaded = useAppFonts();

  useEffect(() => {
    installGlobalErrorHandler();
  }, []);

  if (!fontsLoaded) return <BootLogo />;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ErrorBoundary>
        <AuthProvider>
          <OrdersProvider>
            <CartProvider>
              <ToastProvider>
                <AppNavigator />
              </ToastProvider>
            </CartProvider>
          </OrdersProvider>
        </AuthProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

// Shown for the moment fonts take to load: the same logo, in the same spot,
// as the native splash, so launch reads as one continuous screen.
function BootLogo() {
  const { width } = useWindowDimensions();
  const w = width * (751 / 1242);
  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
      <Image
        source={require("./assets/woja-logo.png")}
        style={{ width: w, height: w * (420 / 751) }}
        resizeMode="contain"
      />
    </View>
  );
}
