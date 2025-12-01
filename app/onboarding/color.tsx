import { useUser } from "@/stores/user-store";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

export default function ColorScreen() {
  const { category, brand, model } = useLocalSearchParams<{
    category: string;
    brand: string;
    model: string;
  }>();
  const [color, setColor] = useState("");
  const { updateVehicle } = useUser();

  const onFinish = async () => {
    await updateVehicle({
      category: category as any,
      brand: brand!,
      model: model!,
      color,
    });
    router.replace("/(tabs)/map");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Couleur</Text>
      <Text style={styles.caption}>
        {brand} {model} ({category})
      </Text>
      <TextInput
        placeholder="Ex: rouge"
        value={color}
        onChangeText={setColor}
        style={styles.input}
      />
      <Button title="Terminer" disabled={!color} onPress={onFinish} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16 },
  title: { fontSize: 24, fontWeight: "600" },
  caption: { color: "#555" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8 },
});
