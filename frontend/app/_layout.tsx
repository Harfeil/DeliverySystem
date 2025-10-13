import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import React from 'react';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { CartProvider } from './Context/CartContext';
import { OrderProvider } from './Context/OrderContext';
import { ShopProvider } from './Context/ShopContext';
import { UserProvider, useUser } from './Context/UserContext';

function AppStack() {
  const { user, loading } = useUser();

  if (loading) return null; // wait for user to load

  return (
    <CartProvider>
      <OrderProvider>
        <ShopProvider userId={user?.id ?? 0}>
          <Stack screenOptions={{ headerShown: false }}>
            {user ? (
              <>
                <Stack.Screen name="ItemListPage" />
              </>
            ) : (
              <>
                <Stack.Screen name="login" />
                <Stack.Screen name="register" />
              </>
            )}
          </Stack>
          <StatusBar style="auto" />
        </ShopProvider>
      </OrderProvider>
    </CartProvider>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <UserProvider>
        <AppStack />
      </UserProvider>
    </ThemeProvider>
  );
}
