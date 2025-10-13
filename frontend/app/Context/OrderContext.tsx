import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import api from "@/api/axios";
import { useUser } from "./UserContext";

// 🔹 Order model interface
export interface Order {
  id?: number;
  productId: number;
  userId: number;
  quantity: number;
  address: string;
  mobileNumber: string;
  currentLocation?: string;
  totalPrice: number;
  status?: string;
  product?: {
    title?: string;
    image?: string;
  };
}

// 🔹 Context type definition
interface OrderContextType {
  orders: Order[];
  loading: boolean;
  addOrder: (
    order: Omit<Order, "id" | "status" | "userId">
  ) => Promise<Order | null>;
  refreshOrders: () => Promise<void>;
}

// 🔹 Create context
const OrderContext = createContext<OrderContextType | undefined>(undefined);

// 🔹 Custom hook
export const useOrder = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrder must be used within an OrderProvider");
  }
  return context;
};

interface Props {
  children: ReactNode;
}

// 🔹 Context provider
export const OrderProvider: React.FC<Props> = ({ children }) => {
  const { user, loading: userLoading } = useUser();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // ✅ Fetch orders when user changes
  useEffect(() => {
    if (user && !userLoading) {
      fetchOrders();
    } else {
      setOrders([]); // clear when logged out
    }
  }, [user, userLoading]);

  // ✅ Fetch orders for the logged-in user
  const fetchOrders = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const res = await api.get(`/orders/user/${user.id}`);

      // Handle unexpected responses gracefully
      if (!res?.data || !Array.isArray(res.data)) {
        setOrders([]); // no data returned
        return;
      }

      setOrders(res.data);
    } catch (error) {
      // No need to log in production
      if (__DEV__) {
        console.warn("⚠️ Failed to fetch orders:", error);
      }

      // Instead of showing an error, just clear orders
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Add new order
  const addOrder = async (order: Omit<Order, "id" | "status" | "userId">) => {
    if (!user) return null;

    try {
      setLoading(true);
      const payload = { ...order, userId: user.id };
      const res = await api.post("/orders", payload);
      const data: Order = res.data;

      if (data) {
        setOrders((prev) => [...prev, data]);
        return data;
      }

      return null;
    } catch (error) {
      if (__DEV__) {
        console.warn("⚠️ Error adding order:", error);
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  // ✅ Refresh orders manually
  const refreshOrders = async () => {
    await fetchOrders();
  };

  return (
    <OrderContext.Provider value={{ orders, loading, addOrder, refreshOrders }}>
      {children}
    </OrderContext.Provider>
  );
};
