import {
  Conversation,
  ConversationMessage,
  GeoPoint,
  UserParkingStatus,
  UserProfile,
  VehicleInfo,
} from "@/types/models";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import * as Location from "expo-location";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

interface AuthState {
  user?: UserProfile;
  loading: boolean;
}

interface UserContextValue extends AuthState {
  signUp: (params: {
    username: string;
    password: string;
    email?: string;
    phone?: string;
  }) => Promise<void>;
  signIn: (params: { username: string; password: string }) => Promise<boolean>;
  signOut: () => Promise<void>;
  updateVehicle: (vehicle: VehicleInfo) => Promise<void>;
  setStatus: (status: UserParkingStatus) => void;
  updateLocation: () => Promise<void>;
  setRadius: (km: number) => void;
  conversations: Conversation[];
  sendMessage: (toUserId: string, body: string) => void;
  listOtherUsers: (center?: GeoPoint) => UserProfile[];
}

const STORAGE_KEY = "placeswap_user_v1";
const CONV_KEY = "placeswap_conversations_v1";

const UserContext = createContext<UserContextValue | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserProfile | undefined>();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const userRef = useRef<UserProfile | undefined>(undefined);

  // Keep userRef in sync with user state
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setUser(JSON.parse(raw));

        const convRaw = await AsyncStorage.getItem(CONV_KEY);
        if (convRaw) {
          setConversations(JSON.parse(convRaw));
        } else {
          // Initialiser avec quelques conversations de démo si l'utilisateur existe
          if (raw) {
            const userData = JSON.parse(raw);
            const demoConversations: Conversation[] = [
              {
                id: `${userData.id}_u_2`,
                userIds: [userData.id, "u_2"],
                messages: [
                  {
                    id: "demo_msg_1",
                    fromUserId: "u_2",
                    toUserId: userData.id,
                    body: "Salut ! Tu cherches une place ?",
                    createdAt: Date.now() - 3600000, // 1h ago
                  },
                  {
                    id: "demo_msg_2",
                    fromUserId: userData.id,
                    toUserId: "u_2",
                    body: "Oui ! Tu en as une de libre ?",
                    createdAt: Date.now() - 3580000,
                  },
                  {
                    id: "demo_msg_3",
                    fromUserId: "u_2",
                    toUserId: userData.id,
                    body: "Parfait ! Je libère dans 10 min près du Carrefour",
                    createdAt: Date.now() - 3560000,
                  },
                ],
                updatedAt: Date.now() - 3560000,
              },
              {
                id: `${userData.id}_u_5`,
                userIds: [userData.id, "u_5"],
                messages: [
                  {
                    id: "demo_msg_4",
                    fromUserId: "u_5",
                    toUserId: userData.id,
                    body: "Hey ! Place dispo au centre-ville",
                    createdAt: Date.now() - 7200000, // 2h ago
                  },
                ],
                updatedAt: Date.now() - 7200000,
              },
            ];
            setConversations(demoConversations);
            await AsyncStorage.setItem(
              CONV_KEY,
              JSON.stringify(demoConversations)
            );
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistUser = useCallback(async (u: UserProfile | undefined) => {
    setUser(u);
    if (u) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    else await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const signUp: UserContextValue["signUp"] = async ({
    username,
    password,
    email,
    phone,
  }) => {
    const passwordHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      password
    );
    const newUser: UserProfile = {
      id: `me_${Date.now()}`,
      username,
      email,
      phone,
      passwordHash,
      status: "idle",
      radiusKm: 5,
    };
    await persistUser(newUser);
  };

  const signIn: UserContextValue["signIn"] = async ({ username, password }) => {
    // local only: accept if stored user matches
    if (!user) return false;
    if (user.username !== username) return false;
    const passwordHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      password
    );
    if (passwordHash !== user.passwordHash) return false;
    return true;
  };

  const signOut = async () => {
    await persistUser(undefined);
  };

  const updateVehicle = useCallback(
    async (vehicle: VehicleInfo) => {
      if (!user) return;
      const updated = { ...user, vehicle };
      await persistUser(updated);
    },
    [user, persistUser]
  );

  const setStatus = useCallback(
    (status: UserParkingStatus) => {
      const currentUser = userRef.current;
      if (!currentUser) return;
      const updated = { ...currentUser, status };
      persistUser(updated);
    },
    [persistUser]
  );

  const updateLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      // Utilise une localisation plus rapide si possible
      const loc = await Promise.race([
        Location.getLastKnownPositionAsync(),
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
      ]);
      const currentUser = userRef.current;
      if (!loc || !currentUser) return;
      const updated = {
        ...currentUser,
        lastLocation: { lat: loc.coords.latitude, lng: loc.coords.longitude },
      };
      persistUser(updated);
    } catch (e) {
      // silencieux pour éviter crash, pourrait logger plus tard
      console.warn("Location update failed", e);
    }
  }, [persistUser]);

  const setRadius = useCallback(
    (km: number) => {
      const currentUser = userRef.current;
      if (!currentUser || currentUser.radiusKm === km) return; // Évite les appels inutiles
      persistUser({ ...currentUser, radiusKm: km });
    },
    [persistUser]
  );

  const persistConversations = useCallback(async (next: Conversation[]) => {
    setConversations(next);
    await AsyncStorage.setItem(CONV_KEY, JSON.stringify(next));
  }, []);

  const sendMessage = useCallback(
    (toUserId: string, body: string) => {
      if (!user) return;
      const idPart = [user.id, toUserId].sort().join("_");
      const existing = conversations.find((c) => c.id === idPart);
      const msg: ConversationMessage = {
        id: `m_${Date.now()}`,
        fromUserId: user.id,
        toUserId,
        body,
        createdAt: Date.now(),
      };
      let next: Conversation[];
      if (existing) {
        next = conversations.map((c) =>
          c.id === existing.id
            ? { ...c, messages: [...c.messages, msg], updatedAt: Date.now() }
            : c
        );
      } else {
        const conv: Conversation = {
          id: idPart,
          userIds: [user.id, toUserId] as [string, string],
          messages: [msg],
          updatedAt: Date.now(),
        };
        next = [conv, ...conversations];
      }
      persistConversations(next);

      // Simuler une réponse automatique après 2-5 secondes
      const responses = [
        "Salut ! Je suis disponible pour échanger ma place 👋",
        "Bonjour ! Oui je peux libérer ma place dans 10 minutes",
        "Hello ! Ma place se trouve près du centre commercial",
        "Salut ! Je pars dans 5 minutes si ça vous intéresse",
        "Bonjour ! Parfait, on peut s'arranger pour l'échange",
        "Hello ! Ma place est gratuite jusqu'à 18h",
        "Salut ! Je suis garé au niveau -1, place B23",
        "Bonjour ! Ça marche, je vous envoie ma localisation",
      ];

      setTimeout(() => {
        const randomResponse =
          responses[Math.floor(Math.random() * responses.length)];
        const autoReply: ConversationMessage = {
          id: `m_${Date.now()}_auto`,
          fromUserId: toUserId,
          toUserId: user.id,
          body: randomResponse,
          createdAt: Date.now(),
        };

        // Récupérer les conversations mises à jour
        setConversations((current) => {
          const existingConv = current.find((c) => c.id === idPart);
          if (existingConv) {
            const nextWithReply = current.map((c) =>
              c.id === idPart
                ? {
                    ...c,
                    messages: [...c.messages, autoReply],
                    updatedAt: Date.now(),
                  }
                : c
            );
            // Sauvegarder directement
            AsyncStorage.setItem(CONV_KEY, JSON.stringify(nextWithReply));
            return nextWithReply;
          }
          return current;
        });
      }, 2000 + Math.random() * 3000); // Entre 2 et 5 secondes
    },
    [user, conversations, persistConversations]
  );

  const listOtherUsers = useCallback((center?: GeoPoint) => {
    const currentUser = userRef.current;
    if (!currentUser) return [];

    const userLocation = center || currentUser.lastLocation;
    const radius = currentUser.radiusKm ?? 5;

    // Si pas de position utilisateur, retourner vide
    if (!userLocation) return [];

    // Générer des users mock autour de la position réelle de l'utilisateur
    // Utiliser des positions fixes basées sur l'index pour éviter les re-renders
    const mockUsers: UserProfile[] = Array.from({ length: 8 }).map((_, i) => {
      // Positions fixes pour éviter les changements constants
      const angle = i * 45; // Répartir uniformément sur 360°
      const distance = 0.005 + (i % 3) * 0.005; // Distances fixes

      const lat =
        userLocation.lat + distance * Math.cos((angle * Math.PI) / 180);
      const lng =
        userLocation.lng + distance * Math.sin((angle * Math.PI) / 180);

      return {
        id: `u_${i + 1}`,
        username: `user${i + 1}`,
        passwordHash: "",
        status: (["idle", "searching", "leaving"] as UserParkingStatus[])[
          i % 3
        ],
        vehicle: {
          category: "citadine",
          brand: "Peugeot",
          model: `${200 + i + 8}`,
          color: ["rouge", "bleu", "noir", "gris"][i % 4],
        },
        lastLocation: { lat, lng },
        radiusKm: 5,
      };
    });

    // Filtrer par rayon
    return mockUsers.filter((u) => {
      if (!u.lastLocation) return false;
      const dx = (u.lastLocation.lat - userLocation.lat) * 111; // rough km lat
      const dy = (u.lastLocation.lng - userLocation.lng) * 85; // crude adjust
      const dist = Math.sqrt(dx * dx + dy * dy);
      return dist <= radius;
    });
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        signUp,
        signIn,
        signOut,
        updateVehicle,
        setStatus,
        updateLocation,
        setRadius,
        conversations,
        sendMessage,
        listOtherUsers,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
};
