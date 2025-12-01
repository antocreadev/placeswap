import { useUser } from "@/stores/user-store";
import { STATUS_COLORS } from "@/types/models";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ThreadScreen() {
  const params = useLocalSearchParams<{
    id?: string;
    otherId?: string;
    username?: string;
    userId?: string; // Pour les clics depuis la carte
  }>();

  const { conversations, user, sendMessage } = useUser();
  const [text, setText] = useState("");
  const listRef = useRef<FlatList>(null);

  // Déterminer l'ID de l'autre utilisateur et son nom
  const otherId = params.otherId || params.userId;
  const username = params.username || `User${otherId}`;

  // Trouver ou créer l'ID de conversation
  const conversationId =
    params.id || (user && otherId ? [user.id, otherId].sort().join("_") : "");
  const conv = conversations.find((c) => c.id === conversationId);

  // Mock user data
  const otherUserData = {
    username: username,
    status: ["searching", "leaving", "idle"][Math.floor(Math.random() * 3)] as
      | "searching"
      | "leaving"
      | "idle",
  };

  useEffect(() => {
    if (conv)
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [conv]);

  const onSend = () => {
    if (!text.trim() || !otherId) return;
    sendMessage(otherId, text.trim());
    setText("");
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
  };

  const formatTime = (timestamp: number) => {
    const now = new Date();
    const msgDate = new Date(timestamp);
    const isToday = now.toDateString() === msgDate.toDateString();

    if (isToday) {
      return msgDate.toLocaleTimeString().slice(0, 5);
    } else {
      return msgDate.toLocaleDateString();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#25D366" barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        <View style={styles.avatarContainer}>
          <Image
            source={require("@/assets/images/voiture2.png")}
            style={[
              styles.headerAvatar,
              { tintColor: STATUS_COLORS[otherUserData.status] },
            ]}
            resizeMode="contain"
          />
        </View>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{otherUserData.username}</Text>
          <Text style={styles.headerSubtitle}>
            {otherUserData.status === "searching" && "🔍 Cherche une place"}
            {otherUserData.status === "leaving" && "🚗 Libère une place"}
            {otherUserData.status === "idle" && "💤 Inactif"}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <FlatList
          ref={listRef}
          contentContainerStyle={styles.messagesList}
          data={conv?.messages ?? []}
          keyExtractor={(m) => m.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const mine = item.fromUserId === user?.id;
            return (
              <View style={styles.messageContainer}>
                <View
                  style={[
                    styles.bubble,
                    mine ? styles.bubbleMine : styles.bubbleOther,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      { color: mine ? "#fff" : "#000" },
                    ]}
                  >
                    {item.body}
                  </Text>
                  <Text
                    style={[
                      styles.time,
                      {
                        color: mine
                          ? "rgba(255,255,255,0.7)"
                          : "rgba(0,0,0,0.5)",
                      },
                    ]}
                  >
                    {formatTime(item.createdAt)}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            placeholder="Tapez votre message..."
            placeholderTextColor="#999"
            value={text}
            onChangeText={setText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            onPress={onSend}
            disabled={!text.trim()}
          >
            <Text style={styles.sendText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#e5ddd5", // WhatsApp background
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#25D366",
    paddingTop: Platform.OS === "ios" ? 44 : 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backBtn: {
    marginRight: 12,
    padding: 4,
  },
  backText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "600",
  },
  avatarContainer: {
    width: 40,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerAvatar: {
    width: 24,
    height: 24,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 2,
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  messageContainer: {
    marginVertical: 2,
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    maxWidth: "80%",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  bubbleMine: {
    backgroundColor: "#dcf8c6",
    alignSelf: "flex-end",
    marginLeft: "20%",
  },
  bubbleOther: {
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    marginRight: "20%",
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  time: {
    fontSize: 11,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  composer: {
    flexDirection: "row",
    padding: 8,
    backgroundColor: "#fff",
    alignItems: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#f7f7f7",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    marginRight: 8,
    fontSize: 16,
    textAlignVertical: "center",
  },
  sendBtn: {
    width: 40,
    height: 40,
    backgroundColor: "#25D366",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    backgroundColor: "#ccc",
  },
  sendText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
