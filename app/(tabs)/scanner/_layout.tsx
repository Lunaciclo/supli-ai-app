import { Stack } from 'expo-router';
import { theme } from '../../../constants/theme';

export default function ScannerLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="result" />
      <Stack.Screen name="supplement-result" />
      <Stack.Screen name="meal-result" />
    </Stack>
  );
}
