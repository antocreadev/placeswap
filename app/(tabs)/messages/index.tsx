import { useUser } from "@/stores/user-store";
import { STATUS_COLORS } from "@/types/models";
import { Link } from "expo-router";
import React from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function MessagesList() {
  const { conversations, user } = useUser();

  // Mock users data pour l'affichage (en vrai app, ça viendrait de l'API)
  const getUserData = (userId: string) => {
    const mockUsers = [
      { id: "u_1", username: "Alice", status: "searching" },
      { id: "u_2", username: "Bob", status: "leaving" },
      { id: "u_3", username: "Charlie", status: "idle" },
      { id: "u_4", username: "Diana", status: "searching" },
      { id: "u_5", username: "Eve", status: "leaving" },
      { id: "u_6", username: "Frank", status: "idle" },
      { id: "u_7", username: "Grace", status: "searching" },
      { id: "u_8", username: "Henry", status: "leaving" },
    ];
    return (
      mockUsers.find((u) => u.id === userId) || {
        id: userId,
        username: `User${userId}`,
        status: "idle",
      }
    );
  };

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    if (diff < 60000) return "maintenant";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>

      <FlatList
        data={conversations.sort((a, b) => b.updatedAt - a.updatedAt)}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>💬</Text>
            <Text style={styles.emptyTitle}>Aucune conversation</Text>
            <Text style={styles.emptySubtitle}>
              Cliquez sur un utilisateur sur la carte pour commencer à discuter
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const otherId = item.userIds.find((u) => u !== user?.id)!;
          const otherUser = getUserData(otherId);
          const lastMessage = item.messages[item.messages.length - 1];
          const isFromMe = lastMessage.fromUserId === user?.id;

          return (
            <Link
              href={{
                pathname: "/(tabs)/messages/thread",
                params: {
                  id: item.id,
                  otherId: otherId,
                  username: otherUser.username,
                },
              }}
              asChild
            >
              <TouchableOpacity style={styles.row}>
                <View style={styles.avatarContainer}>
                  <Image
                    source={require("@/assets/images/voiture2.png")}
                    style={[
                      styles.avatar,
                      {
                        tintColor:
                          STATUS_COLORS[
                            otherUser.status as keyof typeof STATUS_COLORS
                          ],
                      },
                    ]}
                    resizeMode="contain"
                  />
                </View>

                <View style={styles.content}>
                  <View style={styles.topRow}>
                    <Text style={styles.username}>{otherUser.username}</Text>
                    <Text style={styles.time}>
                      {formatTime(item.updatedAt)}
                    </Text>
                  </View>

                  <Text numberOfLines={1} style={styles.preview}>
                    {isFromMe ? "Vous: " : ""}
                    {lastMessage.body}
                  </Text>
                </View>
              </TouchableOpacity>
            </Link>
          );
        }}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#25D366",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: "#f0f0f0",
    alignItems: "center",
  },
  avatarContainer: {
    width: 50,
    height: 50,
    backgroundColor: "#f0f0f0",
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatar: {
    width: 30,
    height: 30,
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  username: {
    fontWeight: "600",
    fontSize: 16,
    color: "#333",
  },
  time: {
    fontSize: 12,
    color: "#999",
  },
  preview: {
    color: "#666",
    fontSize: 14,
    lineHeight: 18,
  },
});
