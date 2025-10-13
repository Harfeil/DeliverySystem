import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Modal,
  Platform,
  Dimensions,
  TextInput,
  ToastAndroid,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useOrder } from "@/app/Context/OrderContext";
import { useCart } from "@/app/Context/CartContext"; // ✅ import cart context

const { width } = Dimensions.get("window");

interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  image: string;
  rating?: { rate: number; count: number };
}

export default function ProductView() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [buyNowModalVisible, setBuyNowModalVisible] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [location, setLocation] = useState("");
  const [contact, setContact] = useState("");
  const router = useRouter();

  const { addOrder } = useOrder();
  const { addToCart } = useCart(); // ✅ from CartContext

  useEffect(() => {
    if (!id) return;
    fetch(`https://fakestoreapi.com/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data))
      .catch((error) => console.error("Error fetching product:", error))
      .finally(() => setLoading(false));
  }, [id]);

  const incrementQuantity = () => setQuantity((prev) => prev + 1);
  const decrementQuantity = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  // ✅ Handle Add to Cart
  const handleAddToCart = async () => {
    if (!product) return;

    try {
      await addToCart({
        ProductId: product.id,
        Quantity: quantity,
        ProductTitle: product.title,
        ProductPrice: product.price,
        ProductImage: product.image,
      });

      if (Platform.OS === "android") {
        ToastAndroid.show("Added to cart 🛒", ToastAndroid.SHORT);
      } else {
        Alert.alert("Success", "Added to cart!");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      Alert.alert("Error", "Failed to add to cart. Please try again.");
    }
  };

  // ✅ Handle Buy Now
  const handleBuyNow = async () => {
    if (!product) return;
    if (!location || !contact) {
      alert("Please fill in your location and contact number.");
      return;
    }

    try {
      const orderData = {
        productId: product.id,
        userId: 1, // replace with logged-in user
        quantity,
        address: location,
        mobileNumber: contact,
        totalPrice: product.price * quantity,
      };

      const result = await addOrder(orderData);

      if (result) {
        setBuyNowModalVisible(false);
        Platform.OS === "android"
          ? ToastAndroid.show("Order placed successfully!", ToastAndroid.SHORT)
          : Alert.alert("Order placed successfully!");
      } else {
        Alert.alert("Failed to place order. Try again.");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      Alert.alert("Error", "Try again later.");
    }
  };

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );

  if (!product)
    return (
      <View style={styles.loadingContainer}>
        <Text>Product not found.</Text>
      </View>
    );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Image source={{ uri: product.image }} style={styles.image} />

      <View style={styles.content}>
        <Text style={styles.title}>{product.title}</Text>

        <View style={styles.row}>
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>⭐ {product.rating?.rate ?? "N/A"}</Text>
            <Text style={styles.count}>({product.rating?.count ?? 0} reviews)</Text>
          </View>
          <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        </View>

        <Text style={styles.description}>{product.description}</Text>

        <View style={styles.buttons}>
          {/* ✅ Add to Cart Button */}
          <TouchableOpacity style={[styles.button, styles.cartButton]} onPress={handleAddToCart}>
            <Text style={styles.buttonText}>🛒 Add to Cart</Text>
          </TouchableOpacity>

          {/* ✅ Buy Now Button */}
          <TouchableOpacity
            style={[styles.button, styles.buyButton]}
            onPress={() => setBuyNowModalVisible(true)}
          >
            <Text style={styles.buttonText}>Buy Now</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ✅ Buy Now Modal (unchanged) */}
      <Modal
        animationType="slide"
        transparent
        visible={buyNowModalVisible}
        onRequestClose={() => setBuyNowModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Complete Your Order</Text>

            {/* Quantity Selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Quantity</Text>
              <View style={styles.quantitySelector}>
                <TouchableOpacity style={styles.quantityButton} onPress={decrementQuantity}>
                  <Text style={styles.quantityButtonText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{quantity}</Text>
                <TouchableOpacity style={styles.quantityButton} onPress={incrementQuantity}>
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Location Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Location / Address</Text>
              <TextInput style={styles.input} value={location} onChangeText={setLocation} />
            </View>

            {/* Contact Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mobile Number</Text>
              <TextInput
                style={styles.input}
                keyboardType="phone-pad"
                value={contact}
                onChangeText={setContact}
              />
            </View>

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancel]}
                onPress={() => setBuyNowModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirm]}
                onPress={handleBuyNow}
              >
                <Text style={styles.modalButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", padding: 20, backgroundColor: "#f8f9fa", width: "100%", minHeight: "100%", paddingTop: 40 },
  content: { width: "100%", maxWidth: 600 },
  image: { width: "100%", maxWidth: 400, height: 300, resizeMode: "contain", borderRadius: 12, marginBottom: 20, backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3, marginTop: Platform.OS === "android" ? 50 : 0 },
  title: { fontSize: 22, fontWeight: "700", color: "#212529", textAlign: "center", marginBottom: 15 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
  ratingContainer: { flexDirection: "row", alignItems: "center" },
  rating: { fontSize: 18, fontWeight: "600", color: "#f39c12" },
  count: { marginLeft: 6, fontSize: 14, color: "#6c757d" },
  price: { fontSize: 22, fontWeight: "700", color: "#007BFF" },
  description: { fontSize: 15, color: "#495057", lineHeight: 22, marginBottom: 20, textAlign: "justify" },
  buttons: { marginTop: 150, flexDirection: "row", justifyContent: "space-between", width: "100%" },
  button: { flex: 1, paddingVertical: 14, borderRadius: 8, alignItems: "center", marginHorizontal: 5 },
  cartButton: { backgroundColor: "#007BFF" },
  buyButton: { backgroundColor: "#28a745" },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  back: { alignSelf: "flex-start", marginBottom: 10 },
  backText: { color: "#007BFF", fontSize: 16 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", width: "100%", height: "100%" },

  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  modalContent: { width: "90%", maxWidth: 400, backgroundColor: "#fff", borderRadius: 16, padding: 20, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 20, textAlign: "center", color: "#212529" },
  inputGroup: { marginBottom: 15 },
  inputLabel: { fontSize: 14, fontWeight: "600", color: "#495057", marginBottom: 5 },
  input: { borderWidth: 1, borderColor: "#ced4da", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },

  // Quantity selector
  quantitySelector: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  quantityButton: { backgroundColor: "#007BFF", paddingHorizontal: 16, paddingVertical: 6, borderRadius: 6 },
  quantityButtonText: { color: "#fff", fontSize: 20, fontWeight: "700" },
  quantityText: { fontSize: 18, fontWeight: "600", marginHorizontal: 12 },

  modalButtons: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  modalButton: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: "center", marginHorizontal: 5 },
  modalCancel: { backgroundColor: "#6c757d" },
  modalConfirm: { backgroundColor: "#28a745" },
  modalButtonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
