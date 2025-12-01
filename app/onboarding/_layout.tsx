import { Stack } from "expo-router";
import React from "react";

export default function OnboardingLayout() {
  return (
    <Stack>
      <Stack.Screen name="category" options={{ title: "Catégorie" }} />
      <Stack.Screen name="brand" options={{ title: "Marque" }} />
      <Stack.Screen name="model" options={{ title: "Modèle" }} />
      <Stack.Screen name="color" options={{ title: "Couleur" }} />
    </Stack>
  );
}
