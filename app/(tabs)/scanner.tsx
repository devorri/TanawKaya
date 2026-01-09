import { AccessibilityService } from '@/lib/accessibility';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Scan, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const router = useRouter();

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity 
          style={styles.permissionBtn} 
          onPress={requestPermission}
        >
          <Text style={styles.permissionBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    
    setScanned(true);
    
    // 1. Accessibility Feedback (Haptics + Voice for PWD)
    AccessibilityService.triggerSuccess();
    AccessibilityService.announce("Artwork scanned. Opening details.");

    // 2. Navigation
    // We navigate to /artwork/[id] using the data from the QR code
    router.push(`/artwork/${data}`);

    // Reset scanner after 3 seconds so the user can scan a different piece
    setTimeout(() => setScanned(false), 3000);
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      >
        <View style={styles.overlay}>
          {/* Top dark area */}
          <View style={styles.unfocusedContainer}></View>

          {/* Middle scanning area */}
          <View style={styles.middleContainer}>
            <View style={styles.unfocusedContainer}></View>
            <View style={styles.focusedContainer}>
              <View style={styles.cornerTopLeft} />
              <View style={styles.cornerTopRight} />
              <View style={styles.cornerBottomLeft} />
              <View style={styles.cornerBottomRight} />
              
              {scanned && (
                <View style={styles.scannedNotice}>
                  <Text style={styles.scannedText}>Loading Art...</Text>
                </View>
              )}
            </View>
            <View style={styles.unfocusedContainer}></View>
          </View>

          {/* Bottom dark area */}
          <View style={styles.unfocusedContainer}>
            <View style={styles.instructions}>
              <Scan color="white" size={32} />
              <Text style={styles.instructionText}>
                Point your camera at the artwork's QR code
              </Text>
            </View>
          </View>
        </View>
      </CameraView>
      
      {/* Close Button to return Home */}
      <TouchableOpacity 
        style={styles.closeBtn} 
        onPress={() => router.push('/')}
      >
        <X color="white" size={24} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  message: { textAlign: 'center', padding: 20, color: 'white', fontSize: 16 },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'center' },
  unfocusedContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  middleContainer: { flexDirection: 'row', height: 280 },
  focusedContainer: { width: 280, position: 'relative', backgroundColor: 'transparent' },
  
  // Custom Corner Styling
  cornerTopLeft: { position: 'absolute', top: 0, left: 0, width: 40, height: 40, borderTopWidth: 5, borderLeftWidth: 5, borderColor: '#5D3FD3', borderRadius: 2 },
  cornerTopRight: { position: 'absolute', top: 0, right: 0, width: 40, height: 40, borderTopWidth: 5, borderRightWidth: 5, borderColor: '#5D3FD3', borderRadius: 2 },
  cornerBottomLeft: { position: 'absolute', bottom: 0, left: 0, width: 40, height: 40, borderBottomWidth: 5, borderLeftWidth: 5, borderColor: '#5D3FD3', borderRadius: 2 },
  cornerBottomRight: { position: 'absolute', bottom: 0, right: 0, width: 40, height: 40, borderBottomWidth: 5, borderRightWidth: 5, borderColor: '#5D3FD3', borderRadius: 2 },
  
  instructions: { alignItems: 'center', paddingHorizontal: 40, marginTop: -40 },
  instructionText: { color: 'white', fontSize: 16, fontWeight: '600', textAlign: 'center', marginTop: 15, opacity: 0.9 },
  
  permissionBtn: { backgroundColor: '#5D3FD3', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 15, alignSelf: 'center' },
  permissionBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  
  closeBtn: { position: 'absolute', top: 60, right: 25, backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: 20 },
  
  scannedNotice: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(93, 63, 211, 0.6)', justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  scannedText: { color: 'white', fontWeight: 'bold' }
});