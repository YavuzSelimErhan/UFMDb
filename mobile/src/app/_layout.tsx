import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../ui";

const client = new QueryClient({
  defaultOptions: { queries: { staleTime: 300000, retry: 1 } },
});

export default function Layout() {
  return (
    <QueryClientProvider client={client}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: "UFMDb" }} />
        <Stack.Screen name="movies/[id]" options={{ title: "Film detayı" }} />
      </Stack>
    </QueryClientProvider>
  );
}
