import { Stack } from "expo-router";
import { stackOptions } from "../../navigation";
export default function ProfileLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: "Profil" }} />
      <Stack.Screen name="pick-favorite" options={{ title: "Favori seç" }} />
      <Stack.Screen name="watched" options={{ title: "İzlediklerim" }} />
      <Stack.Screen name="favorites" options={{ title: "Favorilerim" }} />
      <Stack.Screen name="watchlist" options={{ title: "İzleme listem" }} />
      <Stack.Screen name="movies/[id]" options={{ title: "Film detayı" }} />
    </Stack>
  );
}
