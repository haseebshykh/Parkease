import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { ParkingProvider } from "./src/context/ParkingContext";
import RootNavigator from "./src/navigation/RootNavigator";

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <AuthProvider>
        <ParkingProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </ParkingProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
