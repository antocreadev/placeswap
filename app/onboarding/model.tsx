import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

export default function ModelScreen() {
  const { category, brand } = useLocalSearchParams<{
    category: string;
    brand: string;
  }>();
  const [model, setModel] = useState("");
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Modèle</Text>
      <Text style={styles.caption}>
        {brand} ({category})
      </Text>
      <TextInput
        placeholder="Ex: 208"
        value={model}
        onChangeText={setModel}
        style={styles.input}
      />
      <Button
        title="Suivant"
        disabled={!model}
        onPress={() =>
          router.push({
            pathname: "/onboarding/color",
            params: { category, brand, model },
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
