import { useUser } from "@/stores/user-store";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Button,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";

export default function SignInScreen() {
  const { signIn, user } = useUser();
  const [username, setUsername] = useState(user?.username ?? "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setLoading(true);
    const ok = await signIn({ username, password });
    setLoading(false);
    if (ok) router.replace("/onboarding/category");
    else Alert.alert("Erreur", "Identifiants invalides (ou crée un compte)");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <Text style={styles.title}>Connexion</Text>
            <TextInput
              placeholder="Nom utilisateur"
              value={username}
              onChangeText={setUsername}
              style={styles.input}
              autoCapitalize="none"
              returnKeyType="next"
            />
            <TextInput
              placeholder="Mot de passe"
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={onSubmit}
            />
            <Button
              title={loading ? "..." : "Se connecter"}
              onPress={onSubmit}
            />
            <View style={{ height: 12 }} />
            <Link href="/sign-up">Pas de compte ? Inscription</Link>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
    justifyContent: "center",
    minHeight: 500,
  },
  scrollContent: { flexGrow: 1, justifyContent: "center" },
  title: { fontSize: 28, fontWeight: "600", textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8 },
});
