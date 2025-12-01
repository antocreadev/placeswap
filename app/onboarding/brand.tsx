import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

export default function BrandScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const [brand, setBrand] = useState("");
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Marque</Text>
      <Text style={styles.caption}>Catégorie: {category}</Text>
      <TextInput
        placeholder="Ex: Peugeot"
        value={brand}
        onChangeText={setBrand}
        style={styles.input}
      />
      <Button
        title="Suivant"
        disabled={!brand}
        onPress={() =>
          router.push({
            pathname: "/onboarding/model",
            params: { category, brand },
          })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16 },
  title: { fontSize: 24, fontWeight: "600" },
  caption: { color: "#555" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8 },
});
