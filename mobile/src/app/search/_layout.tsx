import { Stack } from "expo-router";
import { stackOptions } from "../../navigation";
export default function SearchLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: "Ara" }} />
      <Stack.Screen name="movies/[id]" options={{ title: "Film detayı" }} />
    </Stack>
  );
}
