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

export default function Card({ title, artist, imageUrl, category, onPress, isSaved, style }: Props) {
  return (
    <TouchableOpacity 
      style={[styles.card, style]} 
      onPress={onPress} 
      activeOpacity={0.9}
    >
      {/* Artwork Image */}
      <Image source={{ uri: imageUrl }} style={styles.image} />
      
      {/* Category Badge (Optional) */}
      {category && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{category}</Text>
        </View>
      )}

      {/* Content Section */}
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {isSaved && <Heart size={18} color="#FF3B30" fill="#FF3B30" />}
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
          {isSaved && <Download size={14} color="#5D3FD3" />}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: '#F3F3F3',
  },
  badge: {
    position: 'absolute',
    top: 15,
    left: 15,
    backgroundColor: 'rgba(93, 63, 211, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  content: {
    padding: 15,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    flex: 1,
  },
  infoRow: {
    marginTop: 4,
  },
  artist: {
    fontSize: 14,
    color: '#666',
  },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accessIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dotIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
  },
  accessText: {
    fontSize: 11,
    color: '#888',
    fontWeight: '500',
  },
});