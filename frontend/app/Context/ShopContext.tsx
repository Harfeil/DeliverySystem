// src/context/ShopContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import axios from "axios";

// Define types
export interface Shop {
  id: number;
  name: string;
  userId: number;
}

interface ShopContextType {
  shops: Shop[];
  loading: boolean;
  error: string | null;
  fetchShops: () => Promise<void>;
  addShop: (name: string) => Promise<void>;
  deleteShop: (id: number) => Promise<void>;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

// Hook to use context
export const useShop = (): ShopContextType => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
};

// Provider props
interface ShopProviderProps {
  children: ReactNode;
  userId: number;
}

export const ShopProvider: React.FC<ShopProviderProps> = ({
  children,
  userId,
}) => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Change to your backend domain or IP if needed
  const API_URL = "http://192.168.1.35:5107/api/shop";

  const fetchShops = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const response = await axios.get<Shop[]>(`${API_URL}/user/${userId}`);
      setShops(response.data);
    } catch (err) {
      setError("Failed to load shops");
    } finally {
      setLoading(false);
    }
  };

  const addShop = async (name: string) => {
    try {
      const response = await axios.post<Shop>(API_URL, { name, userId });
      setShops((prev) => [...prev, response.data]);
    } catch {
      setError("Failed to add shop");
    }
  };

  const deleteShop = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setShops((prev) => prev.filter((shop) => shop.id !== id));
    } catch {
      setError("Failed to delete shop");
    }
  };

  useEffect(() => {
    fetchShops();
  }, [userId]);

  return (
    <ShopContext.Provider
      value={{ shops, loading, error, fetchShops, addShop, deleteShop }}
    >
      {children}
    </ShopContext.Provider>
  );
};
