import { Stack, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native';

export default function AdminLayout() {
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        // UpSkwela Purple Header
        headerStyle: {
          backgroundColor: '#5D3FD3',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerLeft: () => (
          <TouchableOpacity 
            onPress={() => router.back()} 
            style={{ marginLeft: 10, flexDirection: 'row', alignItems: 'center' }}
          >
            <ChevronLeft color="white" size={24} />
          </TouchableOpacity>
        ),
      }}>
      
      {/* 1. The Main Admin Dashboard */}
      <Stack.Screen 
        name="dashboard" 
        options={{ 
          title: 'Admin Dashboard',
          headerLeft: () => null, // No back button on the main dashboard
        }} 
      />

      {/* 2. The Add/Edit Art Form */}
      <Stack.Screen 
        name="create-art" 
        options={{ 
          title: 'Add New Artwork',
          presentation: 'card', // Standard sliding transition
        }} 
      />
    </Stack>
  );
}