import { Stack } from 'expo-router';

export default function StackNavigator() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Login' }} />
      <Stack.Screen name="register" options={{ title: 'Register' }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="workout-detail" options={{ title: 'Workout detail' }} />
      <Stack.Screen name="new-workout" options={{ title: 'New workout' }} />
    </Stack>
  );
}
