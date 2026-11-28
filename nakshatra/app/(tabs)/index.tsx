import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getBalance } from "../../src/lib/storage";
import { colors } from "../../src/lib/theme";
import { formatPrice, PRODUCTS } from "../../src/lib/products";

export default function HomeScreen() {
  const [credits, setCredits] = useState<number | null>(null);
  const [plan, setPlan] = useState("free");

  useEffect(() => {
    getBalance().then((b) => {
      setCredits(b.credits);
      setPlan(b.plan);
    });
  }, []);

  const featured = PRODUCTS.filter((p) => p.id !== "credit_pack");

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.brand}>Nakshatra</Text>
        <Text style={styles.headline}>Vedic charts that speak in clear, modern language.</Text>
        <Text style={styles.sub}>
          Sidereal kundli + AI interpretation on your phone. Free to taste, paid to go deep.
        </Text>
        {credits !== null ? (
          <Text style={styles.balance}>
            {credits} credit{credits === 1 ? "" : "s"} · {plan} plan
          </Text>
        ) : null}
        <Link href="/chart" asChild>
          <Pressable style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Cast your kundli</Text>
          </Pressable>
        </Link>
        <Link href="/pricing" asChild>
          <Pressable style={styles.ghostBtn}>
            <Text style={styles.ghostBtnText}>Buy credits</Text>
          </Pressable>
        </Link>
      </View>

      <Text style={styles.sectionTitle}>How it makes money</Text>
      {featured.map((product) => (
        <View key={product.id} style={styles.productRow}>
          <View style={styles.productHead}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productPrice}>
              {formatPrice(product.priceCents)}
              {product.id === "soma_pass" ? "/mo" : ""}
            </Text>
          </View>
          <Text style={styles.productBlurb}>{product.blurb}</Text>
        </View>
      ))}

      <Text style={styles.footnote}>
        Guidance app — not medical, legal, or financial advice. Data stays on this device.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.tealDeep },
  content: { paddingBottom: 40 },
  hero: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 36 },
  brand: { color: colors.white, fontSize: 42, fontWeight: "600", letterSpacing: 0.5 },
  headline: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 26,
    lineHeight: 32,
    marginTop: 14,
    fontWeight: "500",
  },
  sub: { color: "rgba(255,255,255,0.72)", fontSize: 16, lineHeight: 24, marginTop: 12 },
  balance: { color: colors.brass, marginTop: 14, fontWeight: "600" },
  primaryBtn: {
    marginTop: 22,
    backgroundColor: colors.brass,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: "center",
  },
  primaryBtnText: { color: colors.ink, fontWeight: "700", fontSize: 15 },
  ghostBtn: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    paddingVertical: 14,
    alignItems: "center",
  },
  ghostBtnText: { color: colors.white, fontWeight: "600", fontSize: 15 },
  sectionTitle: {
    backgroundColor: colors.paper,
    color: colors.ink,
    fontSize: 24,
    fontWeight: "600",
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 8,
  },
  productRow: {
    backgroundColor: colors.paper,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  productHead: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  productName: { color: colors.ink, fontSize: 18, fontWeight: "600", flex: 1 },
  productPrice: { color: colors.teal, fontWeight: "700" },
  productBlurb: { color: colors.inkSoft, marginTop: 6, lineHeight: 20 },
  footnote: {
    backgroundColor: colors.paper,
    color: colors.inkSoft,
    fontSize: 12,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 28,
  },
});
