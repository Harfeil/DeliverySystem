import React, { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
  Platform,
} from "react-native";
import { useOrder } from "@/app/Context/OrderContext";
import { router } from "expo-router";

const COLORS = {
  primary: "#007AFF",
  background: "#F8F9FB",
  card: "#FFFFFF",
  text: "#212529",
  lightText: "#6C757D",
  border: "#E0E0E0",
  success: "#28a745",
  warning: "#ffbf00",
  danger: "#dc3545",
};

const OrderPage: React.FC = () => {
  const { orders, loading, refreshOrders } = useOrder();
  const { width } = useWindowDimensions();

  useEffect(() => {
    refreshOrders();
  }, []);

  // Responsive number of columns
  const numColumns =
    width >= 1200 ? 4 : width >= 900 ? 3 : width >= 600 ? 2 : 1;

  const renderOrder = ({ item }: { item: any }) => (
    <View
      style={[
        styles.card,
        {
          flex: 1 / numColumns,
          marginHorizontal: numColumns > 1 ? 10 : 0,
          maxWidth: numColumns > 1 ? width / numColumns - 20 : "100%",
        },
      ]}
    >
      <View style={styles.row}>
        <Image
          source={{
            uri:
              item.product?.image ||
              "https://via.placeholder.com/150?text=No+Image",
          }}
          style={styles.image}
        />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {item.product?.title ?? "Untitled Product"}
          </Text>
          <Text style={styles.subText}>Quantity: {item.quantity}</Text>
          <Text style={styles.subText}>
            Total: ₱{item.totalPrice?.toFixed(2) ?? "0.00"}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text
          style={[
            styles.status,
            {
              color:
                item.status === "Delivered"
                  ? COLORS.success
                  : item.status === "Preparing"
                  ? COLORS.warning
                  : COLORS.danger,
            },
          ]}
        >
          {item.status ?? "Unknown"}
        </Text>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.viewButton}
          onPress={() => router.push(`./ViewOrderPage?id=${item.id}`)}
        >
          <Text style={styles.viewText}>View</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.header}>My Orders</Text>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No orders found.</Text>
        </View>
      ) : (
        <FlatList
          key={`orders-${numColumns}`}
          data={orders}
          numColumns={numColumns}
          keyExtractor={(item, index) => item.id?.toString() ?? `order-${index}`}
          renderItem={renderOrder}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshOrders}
              tintColor={COLORS.primary}
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 50,
  },
  back: {
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  backText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "500",
  },
  header: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    color: COLORS.text,
    marginBottom: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: COLORS.text,
    marginTop: 12,
    fontSize: 15,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
      web: {
        shadowColor: "#00000020",
        shadowOpacity: 0.15,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        borderWidth: 1,
        borderColor: "#eee",
      },
    }),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: 12,
    marginRight: 14,
    resizeMode: "cover",
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 4,
  },
  subText: {
    fontSize: 14,
    color: COLORS.lightText,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
  },
  status: {
    fontSize: 15,
    fontWeight: "bold",
  },
  viewButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewText: {
    color: COLORS.card,
    fontWeight: "600",
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.lightText,
  },
  listContent: {
    paddingBottom: 50,
  },
});

export default OrderPage;
