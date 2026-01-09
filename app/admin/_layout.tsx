import { COLORS } from '@/constants/Colors';
import { Tabs } from 'expo-router';
import { LayoutDashboard, PlusSquare, QrCode, UserCircle } from 'lucide-react-native';
import React from 'react';

export default function AdminTabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary.navy,
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          height: 70,
          paddingBottom: 12,
          paddingTop: 8,
          borderTopWidth: 0,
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