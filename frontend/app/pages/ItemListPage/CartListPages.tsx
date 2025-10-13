import React, { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { useCart } from "@/app/Context/CartContext";

export default function CartListPage() {
  const { cart, refreshCart, removeFromCart, loading } = useCart(); // ✅ use refreshCart
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();

  useEffect(() => {
    refreshCart(); // ✅ fetch cart dynamically for logged-in user
  }, []);

  const numColumns = screenWidth > 800 ? 3 : screenWidth > 600 ? 2 : 1;

  const renderItem = ({ item }: any) => (
    <View
      style={[
        styles.card,
        { flex: 1 / numColumns, marginHorizontal: numColumns > 1 ? 8 : 0 },
      ]}
    >
      <Image
        source={{
          uri:
            item.ProductImage ||
            "https://via.placeholder.com/300x300.png?text=No+Image",
        }}
        style={[
          styles.image,
          {
            height:
              screenWidth > 1200
                ? 280
                : screenWidth > 900
                ? 240
                : screenWidth > 600
                ? 200
                : screenWidth * 0.5,
          },
        ]}
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {item.ProductTitle ?? "Untitled Product"}
        </Text>
        <Text style={styles.price}>₱{item.ProductPrice?.toFixed(2) ?? "0.00"}</Text>
        <Text style={styles.quantity}>Qty: {item.Quantity}</Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.viewButton]}
            onPress={() => router.push(`./ViewProductPage?id=${item.ProductId}`)}
          >
            <Text style={styles.buttonText}>View</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.removeButton]}
            onPress={() => removeFromCart(item.CartId)}
          >
            <Text style={styles.buttonText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007BFF" />
        <Text style={styles.loadingText}>Loading your cart...</Text>
      </View>
    );
  }

  if (!cart.length) {
    return (
      <View style={styles.emptyScreen}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.emptyContent}>
          <Text style={styles.emptyText}>Your cart is empty.</Text>
        </View>
      </View>
    );
  }


  return (
    <View style={styles.screen}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.header}>Your Cart</Text>

      <FlatList
        key={`grid-${numColumns}`}
        data={cart}
        renderItem={renderItem}
        keyExtractor={(item, index) => item.ProductId.toString() + index}
        numColumns={numColumns}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refreshCart} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8f9fa", // ✅ Consistent light background
    paddingTop: 40,
    paddingHorizontal: 12,
  },
  header: {
    fontSize: 28,
    fontWeight: "700",
    color: "#212529",
    marginBottom: 16,
    textAlign: "center",
  },
  listContainer: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  image: {
    width: "100%",
    borderRadius: 12,
    resizeMode: "contain", // ✅ ensures full visibility without cropping
    backgroundColor: "#e9ecef",
    marginBottom: 10,
    minHeight: 150, // ✅ ensures visibility even on large empty grids
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: "#212529",
    marginBottom: 6,
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    color: "#007BFF",
    marginBottom: 6,
  },
  quantity: {
    fontSize: 14,
    color: "#495057",
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 4,
  },
  viewButton: { backgroundColor: "#17a2b8" },
  removeButton: { backgroundColor: "#dc3545" },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  loadingText: {
    color: "#6c757d",
    marginTop: 10,
    fontSize: 15,
  },
  emptyText: { fontSize: 16, color: "#6c757d" },
  back: {
    alignSelf: "flex-start",
    marginBottom: 10,
    paddingLeft: 8,
  },
  backText: { color: "#007BFF", fontSize: 16 },
    emptyScreen: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    paddingTop: 40,
    paddingHorizontal: 12,
  },
  emptyContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

});
