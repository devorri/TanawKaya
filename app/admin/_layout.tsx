import { COLORS } from '@/constants/Colors';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, LayoutDashboard } from 'lucide-react-native';
import { TouchableOpacity, View } from 'react-native';

export default function AdminLayout() {
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        // Pure White Clean Header
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerShadowVisible: false, // Removes the ugly grey line
        headerTintColor: COLORS.primary.navy,
        headerTitleStyle: {
          fontWeight: '800',
          fontSize: 18,
        },
        headerLeft: () => (
          <TouchableOpacity 
            onPress={() => router.back()} 
            style={{ marginLeft: 5, padding: 8, backgroundColor: '#F8FAFC', borderRadius: 12 }}
          >
            <ChevronLeft color={COLORS.primary.navy} size={22} />
          </TouchableOpacity>
        ),
      }}>
      
      {/* 1. Dashboard - The "Home Base" for Admins */}
      <Stack.Screen 
        name="dashboard" 
        options={{ 
          title: 'Management',
          // Custom header center to include our icon style
          headerTitle: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
               <LayoutDashboard size={18} color={COLORS.primary.navy} />
               <View style={{ height: 4, width: 4, borderRadius: 2, backgroundColor: COLORS.primary.yellow }} />
            </View>
          ),
          headerLeft: () => (
            <TouchableOpacity 
              onPress={() => router.replace('/(tabs)/profile')} 
              style={{ marginLeft: 5, padding: 8, backgroundColor: '#F8FAFC', borderRadius: 12 }}
            >
              <ChevronLeft color={COLORS.primary.navy} size={22} />
            </TouchableOpacity>
          ),
        }} 
      />

      {/* 2. Create Art - The Form */}
      <Stack.Screen 
        name="create-art" 
        options={{ 
          title: 'Curate New Piece',
          presentation: 'card', 
        }} 
      />
    </Stack>
  );
}