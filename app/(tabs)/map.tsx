import { useUser } from "@/stores/user-store";
import { STATUS_COLORS, UserProfile } from "@/types/models";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Circle, Marker, Region } from "react-native-maps";

export default function MapScreen() {
  const { user, updateLocation, listOtherUsers, setStatus, setRadius } =
    useUser();
  const [region, setRegion] = useState<Region | null>(null);
  const mapRef = useRef<MapView | null>(null);
  const [followingUser, setFollowingUser] = useState(true);
  const [selected, setSelected] = useState<UserProfile | null>(null);
  const [isUpdatingRadius, setIsUpdatingRadius] = useState(false);

  // Mémoriser la liste des autres utilisateurs pour éviter les re-calculs
  const others = useMemo(
    () => listOtherUsers(user?.lastLocation),
    [listOtherUsers, user?.lastLocation]
  );

  useEffect(() => {
    (async () => {
      await updateLocation();
    })();
  }, [updateLocation]);
  // Suit la position utilisateur seulement quand followingUser=true (pas de setRegion si déjà centré proche)
  useEffect(() => {
    if (!user?.lastLocation || !followingUser) return;
    const target: Region = {
      latitude: user.lastLocation.lat,
      longitude: user.lastLocation.lng,
      latitudeDelta: region?.latitudeDelta ?? 0.02,
      longitudeDelta: region?.longitudeDelta ?? 0.02,
    };
    setRegion((prev) => {
      if (
        prev &&
        Math.abs(prev.latitude - target.latitude) < 0.0005 &&
        Math.abs(prev.longitude - target.longitude) < 0.0005
      )
        return prev; // changement négligeable => évite re-render
      return target;
    });
    // anime la carte si ref disponible
    if (mapRef.current) {
      mapRef.current.animateToRegion(target, 650);
    }
    // region deltas lues depuis closure précédente: pas besoin dans deps
  }, [
    user?.lastLocation,
    followingUser,
    region?.latitudeDelta,
    region?.longitudeDelta,
  ]);

  return (
    <View style={styles.container}>
      <MapView
        ref={(r) => {
          mapRef.current = r;
        }}
        style={{ flex: 1 }}
        showsUserLocation
        initialRegion={
          region ||
          (user?.lastLocation
            ? {
                latitude: user.lastLocation.lat,
                longitude: user.lastLocation.lng,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              }
            : undefined)
        }
        onRegionChangeComplete={(r) => {
          setRegion(r);
          if (followingUser) setFollowingUser(false);
        }}
        onPress={() => setSelected(null)}
      >
        {/* Cercle de rayon autour de l'utilisateur */}
        {user?.lastLocation && user?.radiusKm && (
          <Circle
            center={{
              latitude: user.lastLocation.lat,
              longitude: user.lastLocation.lng,
            }}
            radius={user.radiusKm * 1000} // radiusKm en mètres
            strokeColor={STATUS_COLORS[user.status] || "#2196f3"}
            strokeWidth={2}
            fillColor={`${STATUS_COLORS[user.status] || "#2196f3"}20`} // 20 = opacity
          />
        )}

        {/* Marqueur utilisateur avec image de voiture */}
        {user?.lastLocation && (
          <Marker
            coordinate={{
              latitude: user.lastLocation.lat,
              longitude: user.lastLocation.lng,
            }}
            title="Vous êtes ici"
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.userMarkerContainer}>
              <Image
                source={require("@/assets/images/voiture.png")}
                style={[
                  styles.carImage,
                  { tintColor: STATUS_COLORS[user.status] || "#2196f3" },
                ]}
                resizeMode="contain"
              />
            </View>
          </Marker>
        )}

        {/* Marqueurs des autres utilisateurs */}
        {others.map((o, index) => (
          <Marker
            key={o.id}
            coordinate={{
              latitude: o.lastLocation!.lat,
              longitude: o.lastLocation!.lng,
            }}
            onPress={(e) => {
              e.stopPropagation();
              setSelected(o);
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={false}
          >
            <TouchableOpacity
              style={styles.otherMarkerContainer}
              onPress={() => setSelected(o)}
              activeOpacity={0.7}
            >
              <Image
                source={require("@/assets/images/voiture2.png")}
                style={[
                  styles.carImage,
                  { tintColor: STATUS_COLORS[o.status] },
                ]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </Marker>
        ))}
      </MapView>
      {!followingUser && user?.lastLocation && (
        <View style={styles.recenterBox}>
          <TouchableOpacity
            style={styles.recenterBtn}
            onPress={() => setFollowingUser(true)}
          >
            <Text style={styles.recenterText}>Recentrer</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            { backgroundColor: STATUS_COLORS.searching },
          ]}
          onPress={() => setStatus("searching")}
        >
          <Text style={styles.actionText}>Je cherche</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: STATUS_COLORS.leaving }]}
          onPress={() => setStatus("leaving")}
        >
          <Text style={styles.actionText}>Je pars</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#607d8b" }]}
          onPress={() => setStatus("idle")}
        >
          <Text style={styles.actionText}>Reset</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.radiusBox}>
        <Text style={styles.radiusLabel}>Rayon: {user?.radiusKm} km</Text>
        <View style={styles.radiusButtons}>
          <TouchableOpacity
            style={styles.radiusBtn}
            disabled={isUpdatingRadius}
            onPress={async () => {
              if (isUpdatingRadius) return;
              setIsUpdatingRadius(true);
              const currentRadius = user?.radiusKm ?? 5;
              const newRadius = Math.max(1, currentRadius - 1);
              setRadius(newRadius);
              // Petit délai pour éviter les clics rapides
              setTimeout(() => setIsUpdatingRadius(false), 300);
            }}
          >
            <Text>-</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.radiusBtn}
            disabled={isUpdatingRadius}
            onPress={async () => {
              if (isUpdatingRadius) return;
              setIsUpdatingRadius(true);
              const currentRadius = user?.radiusKm ?? 5;
              const newRadius = Math.min(30, currentRadius + 1);
              setRadius(newRadius);
              // Petit délai pour éviter les clics rapides
              setTimeout(() => setIsUpdatingRadius(false), 300);
            }}
          >
            <Text>+</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.profileImageContainer}>
                <Image
                  source={require("@/assets/images/voiture2.png")}
                  style={[
                    styles.profileCarImage,
                    { tintColor: STATUS_COLORS[selected?.status || "idle"] },
                  ]}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.modalTitle}>{selected?.username}</Text>
                <Text style={styles.statusText}>
                  {selected?.status === "searching" && "🔍 Cherche une place"}
                  {selected?.status === "leaving" && "🚗 Libère une place"}
                  {selected?.status === "idle" && "💤 Inactif"}
                </Text>
              </View>
            </View>

            {selected?.vehicle && (
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleTitle}>Véhicule:</Text>
                <Text style={styles.vehicleText}>
                  {selected.vehicle.brand} {selected.vehicle.model}
                </Text>
                <Text style={styles.vehicleText}>
                  Couleur: {selected.vehicle.color}
                </Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.messageBtn}
                onPress={() => {
                  if (selected) {
                    router.push({
                      pathname: "/messages/thread",
                      params: {
                        userId: selected.id,
                        username: selected.username,
                      },
                    });
                    setSelected(null);
                  }
                }}
              >
                <Text style={styles.messageBtnText}>💬 Envoyer un message</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setSelected(null)}
              >
                <Text style={styles.closeBtnText}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  userMarkerContainer: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  otherMarkerContainer: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#fff",
  },
  carImage: {
    width: 45,
    height: 45,
  },
  recenterBox: {
    position: "absolute",
    top: 50,
    left: 10,
  },
  recenterBtn: {
    backgroundColor: "#2196f3",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  recenterText: { color: "#fff", fontWeight: "600" },
  actions: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  actionBtn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20 },
  actionText: { color: "#fff", fontWeight: "600" },
  radiusBox: {
    position: "absolute",
    top: 50,
    right: 10,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    alignItems: "center",
    gap: 6,
  },
  radiusLabel: { fontWeight: "600" },
  radiusButtons: { flexDirection: "row", gap: 8 },
  radiusBtn: {
    backgroundColor: "#eceff1",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    gap: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  profileImageContainer: {
    width: 60,
    height: 60,
    backgroundColor: "#f0f0f0",
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  profileCarImage: {
    width: 40,
    height: 40,
  },
  profileInfo: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    color: "#666",
  },
  vehicleInfo: {
    backgroundColor: "#f8f8f8",
    padding: 12,
    borderRadius: 8,
  },
  vehicleTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  vehicleText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  modalActions: {
    gap: 8,
  },
  messageBtn: {
    backgroundColor: "#25D366",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  messageBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  closeBtn: {
    alignSelf: "center",
    padding: 8,
  },
  closeBtnText: {
    color: "#666",
    fontSize: 16,
  },
});
