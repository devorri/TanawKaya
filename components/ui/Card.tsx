import { Download, Heart } from 'lucide-react-native';
import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle
} from 'react-native';

interface Props {
  title: string;
  artist: string;
  imageUrl: string;
  category?: string;
  onPress?: () => void;
  isSaved?: boolean;
  style?: ViewStyle;
}

const NAVY = "#001F3F";
const RED = "#D2042D";

export default function Card({ title, artist, imageUrl, category, onPress, isSaved, style }: Props) {
  return (
    <TouchableOpacity 
      style={[styles.card, style]} 
      onPress={onPress} 
      activeOpacity={0.85}
    >
      {/* Artwork Image */}
      <Image source={{ uri: imageUrl }} style={styles.image} />
      
      {/* Category Badge - Now Navy */}
      {category && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{category}</Text>
        </View>
      )}

      {/* Content Section */}
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {/* Heart is now your specific Brand Red */}
          {isSaved && <Heart size={18} color={RED} fill={RED} />}
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.artist} numberOfLines={1}>by {artist}</Text>
        </View>

        {/* Accessibility Status Indicators */}
        <View style={styles.footer}>
          <View style={styles.accessIcons}>
            <View style={styles.dotIndicator} />
            <Text style={styles.accessText}>Audio & Sign Available</Text>
          </View>
          {/* Replaced purple download icon with a muted navy/gray */}
          {isSaved && <Download size={14} color={NAVY} />}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 24, // Softer curves for the Light style
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9', // Subtle border instead of heavy shadow
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
  },
  image: {
    width: '100%',
    height: 200, // Slightly taller for better visual impact
    backgroundColor: '#FAFAFB',
  },
  badge: {
    position: 'absolute',
    top: 15,
    left: 15,
    backgroundColor: NAVY, // Removed purple, now Brand Navy
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '900', // Heavier weight
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  content: {
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 19,
    fontWeight: '900', // Navy + Heavy weight for headers
    color: NAVY,
    flex: 1,
    letterSpacing: -0.5,
  },
  infoRow: {
    marginTop: 4,
  },
  artist: {
    fontSize: 14,
    color: '#64748B', // Muted blue-gray for secondary text
    fontWeight: '600',
  },
  footer: {
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accessIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dotIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981', // Success green remains for "available" status
  },
  accessText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});