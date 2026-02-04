import { COLORS } from '@/constants/Colors';
import { Tabs } from 'expo-router';
import { LayoutDashboard, PlusSquare, QrCode, UserCircle } from 'lucide-react-native';
import React from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AdminTabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary.navy,
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          // Add system inset to the base height
          height: Platform.OS === 'ios' ? 88 : 70 + insets.bottom,
          // Add system inset to padding to push icons up
          paddingBottom: Platform.OS === 'ios' ? 28 : 12 + insets.bottom,
          paddingTop: 8,
          borderTopWidth: 0,
          backgroundColor: '#FFF',
          elevation: 10,
          shadowColor: '#000',
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
        headerStyle: { backgroundColor: '#FFF' },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '900', color: COLORS.primary.navy },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Management',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <LayoutDashboard size={24} color={color} />,
        }}
      />
      
      {/* --- HIDDEN SCREENS (No Tab Bar Icon) --- */}
      
      <Tabs.Screen
        name="gallery-manager"
        options={{
          href: null, // Hides from tab bar
          headerShown: false, 
        }}
      />

      <Tabs.Screen
        name="visitor-insights"
        options={{
          href: null, // Hides from tab bar
          headerShown: false,
        }}
      />

      {/* --- VISIBLE TABS --- */}

      <Tabs.Screen
        name="create-art"
        options={{
          title: 'Curate Art',
          tabBarLabel: 'Add New',
          tabBarIcon: ({ color }) => <PlusSquare size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="qr-manager"
        options={{
          title: 'Printable QRs',
          tabBarLabel: 'QR Codes',
          tabBarIcon: ({ color }) => <QrCode size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Admin Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => <UserCircle size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}