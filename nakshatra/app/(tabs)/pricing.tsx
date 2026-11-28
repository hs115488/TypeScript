import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { PRODUCTS, formatPrice, type ProductId } from "../../src/lib/products";
import { applyProduct, getBalance } from "../../src/lib/storage";
import { colors } from "../../src/lib/theme";

export default function PricingScreen() {
  const [credits, setCredits] = useState(0);
  const [plan, setPlan] = useState("free");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const refresh = useCallback(() => {
    getBalance().then((b) => {
      setCredits(b.credits);
      setPlan(b.plan);
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  async function buy(productId: ProductId) {
    setBusyId(productId);
    setMessage("");
    try {
      const sessionId = `iap_demo_${productId}_${Date.now()}`;
      const result = await applyProduct(productId, sessionId);
      if (!result.ok) {
        Alert.alert("Purchase failed", result.error);
        return;
      }
      setMessage(
        result.already
          ? "Already unlocked on this device."
          : `Unlocked ${productId}. Credits saved on this phone.`,
      );
      refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.lead}>
        In-app unlocks for this device (demo IAP). Wire App Store / Play Billing when you ship to
        stores. Balance: {credits} · {plan}
      </Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}

      {PRODUCTS.map((product) => (
        <View key={product.id} style={styles.card}>
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{product.name}</Text>
              {product.badge ? <Text style={styles.badge}>{product.badge}</Text> : null}
            </View>
            <Text style={styles.price}>
              {formatPrice(product.priceCents)}
              {product.id === "soma_pass" ? "/mo" : ""}
            </Text>
          </View>
          <Text style={styles.blurb}>{product.blurb}</Text>
          {product.features.map((f) => (
            <Text key={f} style={styles.feature}>
              · {f}
            </Text>
          ))}
          <Pressable
            style={styles.cta}
            disabled={busyId === product.id}
            onPress={() => buy(product.id)}
          >
            <Text style={styles.ctaText}>
              {busyId === product.id ? "Unlocking…" : "Demo unlock"}
            </Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, paddingBottom: 48 },
  lead: { color: colors.inkSoft, lineHeight: 22, marginBottom: 12 },
  message: {
    backgroundColor: "rgba(184,137,59,0.12)",
    borderColor: "rgba(184,137,59,0.35)",
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
    color: colors.ink,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 16,
    marginBottom: 14,
  },
  head: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  name: { fontSize: 20, fontWeight: "600", color: colors.ink },
  badge: {
    marginTop: 4,
    color: colors.brass,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  price: { color: colors.teal, fontWeight: "700", fontSize: 16 },
  blurb: { color: colors.inkSoft, marginTop: 8, marginBottom: 8, lineHeight: 20 },
  feature: { color: colors.ink, marginTop: 2, fontSize: 13 },
  cta: {
    marginTop: 14,
    backgroundColor: colors.teal,
    paddingVertical: 12,
    alignItems: "center",
  },
  ctaText: { color: colors.white, fontWeight: "700" },
});
