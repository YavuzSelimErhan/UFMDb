import { Stack } from "expo-router";
import { stackOptions } from "../../navigation";
export default function HomeLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: "UFMDb" }} />
      <Stack.Screen
        name="collections/index"
        options={{ title: "Koleksiyonlar" }}
      />
      <Stack.Screen name="popular" options={{ title: "Filmler" }} />
      <Stack.Screen name="collections/[id]" options={{ title: "Koleksiyon" }} />
      <Stack.Screen name="movies/[id]" options={{ title: "Film detayı" }} />
    </Stack>
  );
}
