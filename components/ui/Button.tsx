import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, TouchableOpacityProps } from 'react-native';

interface Props extends TouchableOpacityProps {
  title: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
}

export default function Button({ title, loading, variant = 'primary', ...props }: Props) {
  const isSecondary = variant === 'secondary';

  return (
    <TouchableOpacity 
      style={[
        styles.button, 
        isSecondary ? styles.btnSecondary : styles.btnPrimary,
        props.disabled || loading ? styles.disabled : null
      ]} 
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={isSecondary ? "#5D3FD3" : "white"} />
      ) : (
        <Text style={[styles.text, isSecondary ? styles.textSecondary : styles.textPrimary]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 55,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginVertical: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  btnPrimary: { backgroundColor: '#5D3FD3' },
  btnSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#5D3FD3' },
  text: { fontSize: 16, fontWeight: '700' },
  textPrimary: { color: 'white' },
  textSecondary: { color: '#5D3FD3' },
  disabled: { opacity: 0.6 },
});