import React, { createContext, useState, useContext, ReactNode, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, Platform, ToastAndroid } from "react-native";
import api from "@/api/axios";
import { useUser } from "./UserContext";

interface CartItem {
  CartId?: number;
  ProductId: number;
  Quantity: number;
  ProductTitle?: string;
  ProductPrice?: number;
  ProductImage?: string;
}

interface CartContextType {
  cart: CartItem[];
  loading: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (item: CartItem) => Promise<void>;
  removeFromCart: (cartId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useUser();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const showPopup = (message: string) => {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      Alert.alert("Notification", message);
    }
  };

  // 🔹 Fetch cart items for current user
  const fetchCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.get(`/cart/${user.id}`);
      const data = res.data;

      const formatted = Array.isArray(data)
        ? data.map((item: any) => ({
            CartId: item.cartId ?? item.CartId,
            ProductId: item.productId ?? item.ProductId,
            Quantity: item.quantity ?? item.Quantity,
            ProductTitle: item.productTitle ?? item.ProductTitle,
            ProductPrice: item.productPrice ?? item.ProductPrice,
            ProductImage: item.productImage ?? item.ProductImage,
          }))
        : [];

      setCart(formatted);
      await AsyncStorage.setItem("@cart", JSON.stringify(formatted));
    } catch (error) {
      console.error("Error fetching cart:", error);
      const storedCart = await AsyncStorage.getItem("@cart");
      if (storedCart) setCart(JSON.parse(storedCart));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  // ✅ Add to cart
  const addToCart = async (item: CartItem) => {
    if (!user) return;
    setLoading(true);
    try {
      setCart((prev) => {
        const existing = prev.find((i) => i.ProductId === item.ProductId);
        if (existing) {
          return prev.map((i) =>
            i.ProductId === item.ProductId
              ? { ...i, Quantity: i.Quantity + (item.Quantity ?? 1) }
              : i
          );
        } else {
          return [...prev, { ...item, Quantity: item.Quantity ?? 1 }];
        }
      });

      const payload = {
        userId: user.id,
        productId: item.ProductId,
        quantity: item.Quantity ?? 1,
        price: item.ProductPrice ?? 0,
        totalPrice: (item.ProductPrice ?? 0) * (item.Quantity ?? 1),
      };

      const res = await api.post("/cart/add", payload);

      if (res.status === 200) {
        showPopup(`${item.ProductTitle ?? "Product"} added to cart!`);
        await fetchCart();
      } else {
        showPopup("⚠️ Failed to add product to cart.");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      showPopup("❌ Something went wrong while adding to cart.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Remove from cart
  const removeFromCart = async (cartId: number) => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.delete(`/cart/${cartId}`);
      if (res.status === 200) {
        setCart((prev) => prev.filter((item) => item.CartId !== cartId));
        showPopup("🗑 Item removed from cart.");
      } else {
        showPopup("⚠️ Failed to remove item.");
      }
    } catch (error) {
      console.error("Error removing cart item:", error);
      showPopup("❌ Something went wrong while removing item.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Clear entire cart
  const clearCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await api.delete(`/cart/clear/${user.id}`);
      setCart([]);
      await AsyncStorage.removeItem("@cart");
      showPopup("🧹 All items cleared from cart.");
    } catch (error) {
      console.error("Error clearing cart:", error);
      showPopup("⚠️ Failed to clear cart.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CartContext.Provider
      value={{ cart, loading, refreshCart: fetchCart, addToCart, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};
