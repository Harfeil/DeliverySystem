import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Dimensions,
  Animated,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useOrder } from "@/app/Context/OrderContext";

const { width } = Dimensions.get("window");
const theme = {
  primary: "#007AFF",
  text: "#333",
  lightText: "#888",
  background: "#F8F9FB",
  white: "#FFFFFF",
  border: "#E0E0E0",
};

const ViewOrderPage = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { orders } = useOrder();
  const [order, setOrder] = useState<any>(null);
  const [progressAnim] = useState(new Animated.Value(0));

  const statusSteps = ["Preparing", "Out for Delivery", "Delivered"];

  useEffect(() => {
    const found = orders.find((o) => o.id === Number(id));
    setOrder(found);
  }, [id, orders]);

  useEffect(() => {
    if (order?.status) {
      const currentStep = statusSteps.indexOf(order.status);
      Animated.timing(progressAnim, {
        toValue: (currentStep + 1) / statusSteps.length,
        duration: 800,
        useNativeDriver: false,
      }).start();
    }
  }, [order]);

  if (!order) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={{ color: theme.text, marginTop: 10 }}>
          Loading order details...
        </Text>
      </View>
    );
  }

  const currentStep = statusSteps.indexOf(order.status || "Preparing");

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* ✅ Product Image (Responsive) */}
      {order.product.image ? (
        <Image source={{ uri: order.product.image }} style={styles.productImage} />
      ) : (
        <View style={[styles.productImage, styles.imagePlaceholder]}>
          <Text style={{ color: theme.lightText }}>No Image</Text>
        </View>
      )}

      {/* ✅ Product Info */}
      <View style={styles.card}>
        <Text style={styles.title}>{order.product.title}</Text>
        <Text style={styles.detail}>Quantity: {order.quantity}</Text>
        <Text style={styles.detail}>Total Price: ₱{order.totalPrice}</Text>
        <Text style={styles.detail}>Address: {order.address}</Text>
        <Text style={styles.detail}>Mobile: {order.mobileNumber}</Text>
      </View>

      {/* ✅ Progress Section */}
      <View style={styles.statusSection}>
        <Text style={styles.sectionTitle}>Order Status</Text>
        <View style={styles.progressBarContainer}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          />
        </View>

        <View style={styles.statusSteps}>
          {statusSteps.map((step, index) => (
            <View key={index} style={styles.stepItem}>
              <View
                style={[
                  styles.circle,
                  index <= currentStep
                    ? styles.circleActive
                    : styles.circleInactive,
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  index <= currentStep
                    ? styles.textActive
                    : styles.textInactive,
                ]}
              >
                {step}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* ✅ Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>← Back to Orders</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default ViewOrderPage;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center",
    backgroundColor: theme.background,
    minHeight: "100%",
  },
  productImage: {
    width: "80%",
    maxWidth: 400, // ✅ Limit image size for desktop
    height: width < 500 ? 300 : 350, // ✅ Adjust height for larger screens
    borderRadius: 16,
    marginBottom: 20,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    backgroundColor: "#EAEAEA",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: theme.white,
    borderRadius: 16,
    padding: 20,
    width: "100%",
    maxWidth: 600, // ✅ Prevent overly wide layout
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 30,
  },
  title: {
    fontSize: width < 400 ? 20 : 24,
    fontWeight: "bold",
    color: theme.text,
    marginBottom: 10,
    textAlign: "center",
  },
  detail: {
    fontSize: width < 400 ? 14 : 16,
    color: theme.text,
    marginBottom: 6,
  },
  statusSection: {
    width: "100%",
    maxWidth: 600,
    backgroundColor: theme.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.text,
    marginBottom: 15,
    textAlign: "center",
  },
  progressBarContainer: {
    height: 8,
    width: "100%",
    backgroundColor: theme.border,
    borderRadius: 10,
    marginBottom: 25,
  },
  progressBarFill: {
    height: 8,
    backgroundColor: theme.primary,
    borderRadius: 10,
  },
  statusSteps: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stepItem: {
    alignItems: "center",
    flex: 1,
  },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginBottom: 6,
  },
  circleActive: {
    backgroundColor: theme.primary,
  },
  circleInactive: {
    backgroundColor: "#DADADA",
  },
  statusText: {
    fontSize: 12,
    textAlign: "center",
  },
  textActive: {
    color: theme.primary,
  },
  textInactive: {
    color: theme.lightText,
  },
  backButton: {
    marginTop: 40,
    backgroundColor: theme.primary,
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 10,
    elevation: 3,
  },
  backText: {
    color: theme.white,
    fontSize: 16,
    fontWeight: "600",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.background,
  },
});
