import { VehicleCategory } from "@/types/models";
import { router } from "expo-router";
import React, { useState } from "react";
import { Button, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const categories: VehicleCategory[] = [
  "citadine",
  "berline",
  "suv",
  "utilitaire",
  "moto",
  "autre",
];

export default function CategoryScreen() {
  const [selected, setSelected] = useState<VehicleCategory | null>(null);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Catégorie de véhicule</Text>
      <View style={styles.list}>
        {categories.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.item, selected === c && styles.itemSelected]}
            onPress={() => setSelected(c)}
          >
            <Text style={{ textTransform: "capitalize" }}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Button
        title="Suivant"
        disabled={!selected}
        onPress={() =>
          router.push({
            pathname: "/onboarding/brand",
            params: { category: selected! },
          })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 24 },
  title: { fontSize: 24, fontWeight: "600" },
  list: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  item: { padding: 12, borderWidth: 1, borderColor: "#ccc", borderRadius: 8 },
  itemSelected: { backgroundColor: "#e0f2f1", borderColor: "#26a69a" },
});
