import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getSessionResult, type SessionResult } from "../src/lib/sessionResult";
import { colors } from "../src/lib/theme";

export default function ReadingScreen() {
  const [result, setResult] = useState<SessionResult | null>(null);

  useEffect(() => {
    const current = getSessionResult();
    if (!current) {
      router.replace("/chart");
      return;
    }
    setResult(current);
  }, []);

  if (!result) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Loading reading…</Text>
      </View>
    );
  }

  const { chart, reading, credits, plan } = result;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>{reading.tier} reading</Text>
      <Text style={styles.title}>{reading.title}</Text>
      <Text style={styles.teaser}>{reading.teaser}</Text>
      <Text style={styles.meta}>
        {chart.name} · {chart.birthPlace} · Lagna {chart.lagna} · Moon {chart.moonNakshatra}
      </Text>
      <Text style={styles.meta}>
        Plan {plan} · {credits} credits
      </Text>

      <View style={styles.table}>
        {chart.planets.map((p) => (
          <View key={p.planet} style={styles.row}>
            <Text style={styles.cellStrong}>{p.sanskrit}</Text>
            <Text style={styles.cell}>{p.rashi}</Text>
            <Text style={styles.cell}>
              {p.nakshatra} p{p.pada}
            </Text>
            <Text style={styles.cell}>H{p.house}</Text>
          </View>
        ))}
      </View>

      {reading.sections.map((section) => (
        <View key={section.heading} style={styles.section}>
          <Text style={styles.heading}>{section.heading}</Text>
          <Text style={[styles.body, section.locked && styles.locked]}>{section.body}</Text>
          {section.locked ? (
            <Pressable onPress={() => router.push("/pricing")}>
              <Text style={styles.link}>Unlock full AI reading →</Text>
            </Pressable>
          ) : null}
        </View>
      ))}

      {reading.remedies.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.heading}>Living remedies</Text>
          {reading.remedies.map((r) => (
            <Text key={r} style={styles.body}>
              · {r}
            </Text>
          ))}
        </View>
      ) : null}

      <Pressable style={styles.cta} onPress={() => router.push("/pricing")}>
        <Text style={styles.ctaText}>{reading.monetizationHint}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, paddingBottom: 48 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  muted: { color: colors.inkSoft },
  kicker: {
    color: colors.brass,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: { color: colors.ink, fontSize: 28, fontWeight: "600", marginTop: 8 },
  teaser: { color: colors.inkSoft, marginTop: 10, lineHeight: 22 },
  meta: { color: colors.inkSoft, marginTop: 6, fontSize: 13 },
  table: {
    marginTop: 18,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingVertical: 8,
    paddingHorizontal: 8,
    gap: 6,
  },
  cellStrong: { flex: 1.1, color: colors.ink, fontWeight: "600", fontSize: 12 },
  cell: { flex: 1, color: colors.inkSoft, fontSize: 12 },
  section: { marginTop: 20, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 14 },
  heading: { color: colors.ink, fontSize: 18, fontWeight: "600" },
  body: { color: colors.inkSoft, marginTop: 8, lineHeight: 22 },
  locked: { opacity: 0.45 },
  link: { color: colors.teal, marginTop: 10, fontWeight: "700" },
  cta: {
    marginTop: 24,
    backgroundColor: "rgba(184,137,59,0.12)",
    borderWidth: 1,
    borderColor: "rgba(184,137,59,0.35)",
    padding: 14,
  },
  ctaText: { color: colors.ink, lineHeight: 20 },
});
