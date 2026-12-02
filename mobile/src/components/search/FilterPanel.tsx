import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getGenres, Period, SearchFilters } from "@/api/catalog";
import { colors, RequestState, styles } from "../ui";

export function periodLabel(period?: Period) {
  if (!period) return "";
  return period.kind === "year"
    ? String(period.value)
    : period.value + "–" + (period.value + 9);
}

function Choice({
  label,
  selected,
  press,
}: {
  label: string;
  selected: boolean;
  press: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={press}
      style={[
        layout.choice,
        selected && { backgroundColor: "#284966", borderColor: colors.accent },
      ]}
    >
      <Text style={{ color: colors.text }}>{label}</Text>
    </Pressable>
  );
}

export function FilterPanel({
  initial,
  close,
  apply,
}: {
  initial: SearchFilters;
  close: () => void;
  apply: (value: SearchFilters) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [decade, setDecade] = useState<number | undefined>(
    initial.period && Math.floor(initial.period.value / 10) * 10,
  );
  const [genresOpen, setGenresOpen] = useState(false);
  const genres = useQuery({
    queryKey: ["genres"],
    queryFn: ({ signal }) => getGenres(signal),
    enabled: genresOpen,
  });
  const now = new Date().getFullYear();
  const latest = Math.floor(now / 10) * 10;
  const insets = useSafeAreaInsets();
  function selectPeriod(period?: Period) {
    setDraft({ ...draft, period });
  }
  return (
    <Modal visible transparent animationType="slide" onRequestClose={close}>
      <View
        style={{
          flex: 1,
          justifyContent: "flex-end",
          backgroundColor: "rgba(0,0,0,0.55)",
        }}
      >
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={close}
        />
        <View
          accessibilityViewIsModal
          style={[layout.panel, { paddingBottom: Math.max(16, insets.bottom) }]}
        >
          <View style={layout.row}>
            <Text style={styles.title}>Filtreler</Text>
            <Pressable
              accessibilityRole="button"
              onPress={close}
              style={layout.action}
            >
              <Text style={layout.link}>Kapat</Text>
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 12, paddingBottom: 8 }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: genresOpen }}
              onPress={() => setGenresOpen(!genresOpen)}
              style={layout.choice}
            >
              <Text style={{ color: colors.text }}>
                Tür · {draft.genre || "Tüm türler"} {genresOpen ? "▴" : "▾"}
              </Text>
            </Pressable>
            {genresOpen && (
              <View style={layout.wrap}>
                {!genres.data ? (
                  <RequestState
                    retry={genres.isError ? () => genres.refetch() : undefined}
                  />
                ) : (
                  <>
                    <Choice
                      label="Tüm türler"
                      selected={!draft.genre}
                      press={() => {
                        setDraft({ ...draft, genre: undefined });
                        setGenresOpen(false);
                      }}
                    />
                    {genres.data.map((g) => {
                      const name = g.nameTr || g.name;
                      return (
                        <Choice
                          key={g.id}
                          label={name}
                          selected={draft.genre === name}
                          press={() => {
                            setDraft({ ...draft, genre: name });
                            setGenresOpen(false);
                          }}
                        />
                      );
                    })}
                  </>
                )}
              </View>
            )}
            <Text style={styles.secondary}>
              Dönem · {periodLabel(draft.period) || "Tüm yıllar"}
            </Text>
            {decade === undefined ? (
              <View style={layout.wrap}>
                <Choice
                  label="Tüm yıllar"
                  selected={!draft.period}
                  press={() => selectPeriod()}
                />
                {Array.from(
                  { length: (latest - 1900) / 10 + 1 },
                  (_, i) => latest - i * 10,
                ).map((d) => (
                  <Choice
                    key={d}
                    label={String(d) + "–" + (d + 9)}
                    selected={
                      !!draft.period &&
                      Math.floor(draft.period.value / 10) * 10 === d
                    }
                    press={() => setDecade(d)}
                  />
                ))}
              </View>
            ) : (
              <>
                <Pressable
                  accessibilityRole="button"
                  style={layout.action}
                  onPress={() => setDecade(undefined)}
                >
                  <Text style={layout.link}>‹ Dönemlere dön</Text>
                </Pressable>
                <View style={layout.wrap}>
                  <Choice
                    label={decade + "–" + (decade + 9) + " (tümü)"}
                    selected={
                      draft.period?.kind === "decade" &&
                      draft.period.value === decade
                    }
                    press={() =>
                      selectPeriod({ kind: "decade", value: decade })
                    }
                  />
                  {Array.from(
                    { length: Math.min(10, now - decade + 1) },
                    (_, i) => decade + i,
                  ).map((year) => (
                    <Choice
                      key={year}
                      label={String(year)}
                      selected={
                        draft.period?.kind === "year" &&
                        draft.period.value === year
                      }
                      press={() => selectPeriod({ kind: "year", value: year })}
                    />
                  ))}
                </View>
              </>
            )}
          </ScrollView>
          <View style={layout.row}>
            <Pressable
              accessibilityRole="button"
              style={layout.action}
              onPress={() => {
                setDraft({});
                setDecade(undefined);
              }}
            >
              <Text style={layout.link}>Sıfırla</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => apply(draft)}
              style={layout.apply}
            >
              <Text style={{ fontWeight: "700", color: colors.background }}>
                Uygula
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const layout = StyleSheet.create({
  panel: {
    maxHeight: "85%",
    backgroundColor: colors.background,
    padding: 16,
    gap: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: {
    borderWidth: 1,
    borderColor: "#415065",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  action: { paddingVertical: 10, paddingHorizontal: 4 },
  link: { color: colors.accent },
  apply: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
});
