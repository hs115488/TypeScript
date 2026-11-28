import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { PLACES, findPlace } from "../../src/lib/places";
import { getBalance, saveChart, saveReading, spendCredit } from "../../src/lib/storage";
import { setSessionResult } from "../../src/lib/sessionResult";
import { colors } from "../../src/lib/theme";
import { computeChart } from "../../src/lib/vedic/chart";
import { generateReading, type ReadingTier } from "../../src/lib/vedic/interpret";

const TIERS: { id: ReadingTier; label: string }[] = [
  { id: "free", label: "Free Moon" },
  { id: "essential", label: "Essential" },
  { id: "premium", label: "Premium" },
];

export default function ChartScreen() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("1992-08-15");
  const [birthTime, setBirthTime] = useState("06:24");
  const [placeIndex, setPlaceIndex] = useState(0);
  const [tier, setTier] = useState<ReadingTier>("free");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [credits, setCredits] = useState<number | null>(null);
  const [plan, setPlan] = useState("free");

  useEffect(() => {
    getBalance().then((b) => {
      setCredits(b.credits);
      setPlan(b.plan);
    });
  }, []);

  async function onGenerate() {
    setBusy(true);
    setError("");
    try {
      const place = PLACES[placeIndex] ?? findPlace(PLACES[0].name);
      if (!place) throw new Error("Pick a birth place.");
      if (!name.trim()) throw new Error("Enter a name.");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) throw new Error("Date must be YYYY-MM-DD.");
      if (!/^\d{2}:\d{2}$/.test(birthTime)) throw new Error("Time must be HH:MM.");

      const chart = computeChart({
        name: name.trim().slice(0, 80),
        birthDate,
        birthTime,
        birthPlace: place.name,
        latitude: place.latitude,
        longitude: place.longitude,
        timezoneOffset: place.timezoneOffset,
      });
      const chartId = await saveChart(chart);

      let readingTier: ReadingTier = "free";
      if (tier !== "free") {
        const spent = await spendCredit(1);
        if (!spent.ok) {
          setError("Not enough credits. Open the Buy tab to unlock.");
          const reading = generateReading(chart, "free");
          reading.sections = [
            {
              heading: "Upgrade required",
              body: "Your kundli is ready on this phone. Buy credits or Soma Pass for Essential/Premium.",
            },
            ...reading.sections,
          ];
          setSessionResult({
            chartId,
            chart,
            reading,
            credits: spent.credits,
            plan: spent.plan,
          });
          setCredits(spent.credits);
          setPlan(spent.plan);
          router.push("/reading");
          return;
        }
        readingTier = tier;
        setCredits(spent.credits);
        setPlan(spent.plan);
      }

      const reading = generateReading(chart, readingTier);
      await saveReading(chartId, reading);
      const balance = await getBalance();
      setSessionResult({
        chartId,
        chart,
        reading,
        credits: balance.credits,
        plan: balance.plan,
      });
      setCredits(balance.credits);
      setPlan(balance.plan);
      router.push("/reading");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.lead}>
        Enter birth details for a sidereal chart and AI reading on-device.
        {credits !== null ? (
          <Text style={styles.balance}>
            {" "}
            Balance: {credits} · {plan}
          </Text>
        ) : null}
      </Text>

      <Text style={styles.label}>Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        placeholderTextColor={colors.inkSoft}
        style={styles.input}
      />

      <Text style={styles.label}>Birth place</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        {PLACES.map((p, i) => (
          <Pressable
            key={p.name}
            onPress={() => setPlaceIndex(i)}
            style={[styles.chip, placeIndex === i && styles.chipOn]}
          >
            <Text style={[styles.chipText, placeIndex === i && styles.chipTextOn]}>{p.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.label}>Birth date (YYYY-MM-DD)</Text>
      <TextInput value={birthDate} onChangeText={setBirthDate} style={styles.input} autoCapitalize="none" />

      <Text style={styles.label}>Birth time (HH:MM)</Text>
      <TextInput value={birthTime} onChangeText={setBirthTime} style={styles.input} autoCapitalize="none" />

      <Text style={styles.label}>Reading depth</Text>
      <View style={styles.tierRow}>
        {TIERS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTier(t.id)}
            style={[styles.tier, tier === t.id && styles.tierOn]}
          >
            <Text style={[styles.tierText, tier === t.id && styles.tierTextOn]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.cta} onPress={onGenerate} disabled={busy}>
        {busy ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.ctaText}>Generate Vedic reading</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, paddingBottom: 48 },
  lead: { color: colors.inkSoft, fontSize: 15, lineHeight: 22, marginBottom: 8 },
  balance: { color: colors.teal, fontWeight: "700" },
  label: { marginTop: 16, marginBottom: 6, color: colors.inkSoft, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: colors.ink,
    fontSize: 16,
  },
  chips: { flexGrow: 0, marginBottom: 4 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: colors.white,
  },
  chipOn: { backgroundColor: colors.teal, borderColor: colors.teal },
  chipText: { color: colors.ink, fontSize: 13 },
  chipTextOn: { color: colors.white, fontWeight: "600" },
  tierRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tier: {
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  tierOn: { backgroundColor: colors.teal, borderColor: colors.teal },
  tierText: { color: colors.ink, fontSize: 13 },
  tierTextOn: { color: colors.white, fontWeight: "700" },
  error: { color: colors.danger, marginTop: 12 },
  cta: {
    marginTop: 24,
    backgroundColor: colors.teal,
    paddingVertical: 14,
    alignItems: "center",
  },
  ctaText: { color: colors.white, fontWeight: "700", fontSize: 15 },
});
