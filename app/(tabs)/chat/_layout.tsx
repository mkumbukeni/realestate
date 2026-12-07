import { Stack } from "expo-router";

export default function ChatLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { paddingTop: 100 },
      }}
    >
      <Stack.Screen name="index" />
    </Stack>
  );
}
