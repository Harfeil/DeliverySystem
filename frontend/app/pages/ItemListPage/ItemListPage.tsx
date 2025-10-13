import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  ToastAndroid, // for Android toast
  Platform,
} from "react-native";
import { useCart } from "@/app/Context/CartContext";
import { push } from "expo-router/build/global-state/routing";

const { width: windowWidth } = Dimensions.get("window");

interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  image: string;
}

export default function ItemListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [screenWidth, setScreenWidth] = useState(windowWidth);
  const router = useRouter();
  const { addToCart } = useCart();

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((error) => console.error("Error fetching products:", error))
      .finally(() => setLoading(false));
  }, []);

  // Handle screen resize for web
  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenWidth(window.width);
    });

    // cleanup
    return () => {
      subscription.remove();
    };
  }, []);

  // Grid layout logic
  const MAX_CARD_WIDTH = 300;
  const numColumns = Math.floor(screenWidth / (MAX_CARD_WIDTH + 16)) || 1; // avoid 0
  const cardWidth = screenWidth / numColumns - 16;

  const handleAddToCart = (item: Product) => {
    addToCart({
      ProductId: item.id,
      Quantity: 1,
      ProductTitle: item.title,
      ProductPrice: item.price,
      ProductImage: item.image,
    });

    // Show toast / dialog
    if (Platform.OS === "android") {
      ToastAndroid.show(`${item.title} added to cart!`, ToastAndroid.SHORT);
    } else {
      alert(`${item.title} added to cart!`);
    }
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={[styles.card, { width: cardWidth }]}>
      <Image source={{ uri: item.image }} style={[styles.image, { width: cardWidth * 0.9, height: cardWidth * 0.6 }]} />
      <View style={styles.info}>
        <Text numberOfLines={2} style={styles.title}>{item.title}</Text>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.button, styles.addButton]} onPress={() => handleAddToCart(item)}>
            <Text style={styles.buttonText}>Add to Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.detailButton]} onPress={() => router.push(`./ViewProductPage?id=${item.id}`)}>
            <Text style={styles.detailButtonText}>View</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.product_list}>Product List</Text>

      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={numColumns}
        key={`flatlist-${numColumns}`} // important for dynamic columns
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Cart Button */}
      <TouchableOpacity style={styles.floatingCartButton} onPress={() => router.push("./CartListPages")}>
        <Text style={styles.floatingCartText}>🛒 View Carts</Text>
      </TouchableOpacity>

      {/* Floating Profile Button */}
      <TouchableOpacity style={styles.floatingProfileButton} onPress={() => router.push("../ProfilePage/ProfilePage")}>
        <Image source={{ uri: "https://i.pravatar.cc/150?img=32" }} style={styles.profileImage} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f5f6fa", paddingTop: 10, marginLeft: -10 },
  product_list: { fontSize: 26, fontWeight: "700", marginVertical: 20, color: "#333", paddingLeft: 20 },
  listContainer: { paddingHorizontal: 12, paddingBottom: 120, justifyContent: "center" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    margin: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    alignItems: "center",
  },
  image: { borderRadius: 10, resizeMode: "contain", backgroundColor: "#f9f9f9", marginBottom: 10 },
  info: { width: "100%", justifyContent: "space-between" },
  title: { fontSize: 16, fontWeight: "600", color: "#222", marginBottom: 6 },
  price: { fontSize: 18, fontWeight: "bold", color: "#007BFF", marginBottom: 8 },
  buttonRow: { flexDirection: "row", justifyContent: "space-between" },
  button: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: "center", marginHorizontal: 3 },
  addButton: { backgroundColor: "#007BFF" },
  detailButton: { backgroundColor: "#E9ECEF" },
  buttonText: { color: "#fff", fontWeight: "600" },
  detailButtonText: { color: "#007BFF", fontWeight: "600" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  floatingCartButton: {
    position: "absolute",
    bottom: 30,
    left: 20,
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 25,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  floatingCartText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  floatingProfileButton: {
    position: "absolute",
    top: 20,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    backgroundColor: "#fff",
  },
  profileImage: { width: "100%", height: "100%" },
});
