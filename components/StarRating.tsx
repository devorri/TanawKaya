import { Star } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props {
  rating: number;
  onRate: (val: number) => void;
}

export default function StarRating({ rating, onRate }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Rate Accessibility Experience</Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((num) => (
          <TouchableOpacity key={num} onPress={() => onRate(num)}>
            <Star 
              size={32} 
              color={num <= rating ? "#FFD700" : "#DDD"} 
              fill={num <= rating ? "#FFD700" : "transparent"} 
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 15 },
  label: { fontSize: 14, color: '#666', marginBottom: 8, fontWeight: '600' },
  stars: { flexDirection: 'row', gap: 10 }
});