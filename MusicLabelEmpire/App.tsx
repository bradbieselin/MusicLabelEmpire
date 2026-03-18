import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { useStreamingEngine } from './src/hooks/useStreamingEngine';

function GameEngine() {
  useStreamingEngine();
  return null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <GameEngine />
      <AppNavigator />
    </SafeAreaProvider>
  );
}
