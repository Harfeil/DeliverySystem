import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useUser } from "@/app/Context/UserContext";

const { width } = Dimensions.get("window");
const isLargeScreen = width > 800; // for desktops/laptops

export default function ProfileScreen() {
  const router = useRouter();
  const { user, loading, logout } = useUser();

  if (loading) return null;

  if (!user) {
    router.replace("/login");
    return null;
  }

  const handleLogout = () => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm("Are you sure you want to logout?");
      if (confirmed) logout();
    } else {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: () => logout() },
      ]);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ alignItems: "center", paddingBottom: 50 }}
    >
      <View style={styles.card}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Image
          source={{
            uri: "https://cdn-icons-png.flaticon.com/512/147/147144.png",
          }}
          style={[styles.avatar, isLargeScreen && { width: 130, height: 130 }]}
        />
        <Text style={[styles.email, isLargeScreen && { fontSize: 17 }]}>
          {user.email}
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("../ShopPage/ShopPage")}
        >
          <Text style={styles.buttonText}>🏪 My Shops</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("../ItemListPage/CartListPages")}
        >
          <Text style={styles.buttonText}>🛒 View Cart</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("../OrderPage/OrderPage")}
        >
          <Text style={styles.buttonText}>📦 My Orders</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  card: {
    marginTop: 60,
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 25,
    borderRadius: 20,
    width: "90%",
    maxWidth: 500, // ✅ keeps layout narrow on large screens
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 60,
    marginBottom: 15,
  },
  email: {
    fontSize: 15,
    color: "#6c757d",
    marginTop: 4,
  },
  buttonsContainer: {
    marginTop: 30,
    width: "90%",
    maxWidth: 500, // ✅ limits button area width
  },
  button: {
    backgroundColor: "#ffffff",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1.5,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  buttonText: {
    color: "#212529",
    fontWeight: "600",
    fontSize: 16,
  },
  logoutButton: {
    marginTop: 80,
    width: "90%",
    maxWidth: 500,
    backgroundColor: "#dc3545",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  back: {
    alignSelf: "flex-start",
    paddingLeft: 10,
    marginBottom: 10,
  },
  backText: {
    color: "#007BFF",
    fontSize: 16,
  },
});
