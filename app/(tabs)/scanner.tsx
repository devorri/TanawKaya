import { AccessibilityService } from '@/lib/accessibility';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Scan, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false); 
  const router = useRouter();

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { backgroundColor: '#FFF', justifyContent: 'center' }]}>
        <View style={styles.permissionIconCircle}>
           <Scan color="#001F3F" size={40} />
        </View>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity 
          style={styles.permissionBtn} 
          onPress={requestPermission}
        >
          <Text style={styles.permissionBtnText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: '#64748B', fontWeight: '700' }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned || isNavigating) return;
    if (!data) return;

    setScanned(true);
    setIsNavigating(true);
    
    AccessibilityService.triggerSuccess();
    AccessibilityService.announce("Artwork scanned. Opening details.");

    router.replace(`/artwork/${data}`);

    setTimeout(() => {
      setScanned(false);
      setIsNavigating(false);
    }, 3000);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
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
          <View style={styles.unfocusedContainer}>
             <Text style={styles.topBrandText}>INCLUSIVIEW SCAN</Text>
          </View>

          {/* Middle scanning area */}
          <View style={styles.middleContainer}>
            <View style={styles.unfocusedContainer}></View>
            <View style={styles.focusedContainer}>
              {/* Corner Brackets - Updated to Signature Red */}
              <View style={styles.cornerTopLeft} />
              <View style={styles.cornerTopRight} />
              <View style={styles.cornerBottomLeft} />
              <View style={styles.cornerBottomRight} />
              
              {scanned && (
                <View style={styles.scannedNotice}>
                  <Text style={styles.scannedText}>Finding Artwork...</Text>
                </View>
              )}
            </View>
            <View style={styles.unfocusedContainer}></View>
          </View>

          {/* Bottom dark area */}
          <View style={styles.unfocusedContainer}>
            <View style={styles.instructions}>
              <View style={styles.scanIconBg}>
                <Scan color="#D2042D" size={28} />
              </View>
              <Text style={styles.instructionText}>
                Point your camera at the artwork's QR code
              </Text>
            </View>
          </View>
        </View>
      </CameraView>
      
      {/* Close Button */}
      <TouchableOpacity 
        style={styles.closeBtn} 
        onPress={() => router.replace('/')}
      >
        <X color="white" size={24} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  message: { textAlign: 'center', paddingHorizontal: 40, color: '#001F3F', fontSize: 18, fontWeight: '800', marginBottom: 30 },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'center' },
  unfocusedContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  middleContainer: { flexDirection: 'row', height: 280 },
  focusedContainer: { width: 280, position: 'relative', backgroundColor: 'transparent' },
  
  // SCANNER BRACKETS - RED ACCENTS
  cornerTopLeft: { position: 'absolute', top: 0, left: 0, width: 45, height: 45, borderTopWidth: 6, borderLeftWidth: 6, borderColor: '#D2042D', borderTopLeftRadius: 20 },
  cornerTopRight: { position: 'absolute', top: 0, right: 0, width: 45, height: 45, borderTopWidth: 6, borderRightWidth: 6, borderColor: '#D2042D', borderTopRightRadius: 20 },
  cornerBottomLeft: { position: 'absolute', bottom: 0, left: 0, width: 45, height: 45, borderBottomWidth: 6, borderLeftWidth: 6, borderColor: '#D2042D', borderBottomLeftRadius: 20 },
  cornerBottomRight: { position: 'absolute', bottom: 0, right: 0, width: 45, height: 45, borderBottomWidth: 6, borderRightWidth: 6, borderColor: '#D2042D', borderBottomRightRadius: 20 },
  
  topBrandText: { color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: '900', letterSpacing: 3, marginTop: 40 },
  
  instructions: { alignItems: 'center', paddingHorizontal: 50, marginTop: -20 },
  scanIconBg: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  instructionText: { color: 'white', fontSize: 16, fontWeight: '700', textAlign: 'center', lineHeight: 22, opacity: 0.9 },
  
  // PERMISSION STATE STYLING
  permissionIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginBottom: 20, alignSelf: 'center' },
  permissionBtn: { backgroundColor: '#001F3F', paddingHorizontal: 40, paddingVertical: 18, borderRadius: 20, elevation: 5 },
  permissionBtnText: { color: 'white', fontWeight: '900', fontSize: 16, letterSpacing: 0.5 },
  
  closeBtn: { position: 'absolute', top: 50, right: 20, backgroundColor: 'rgba(0,0,0,0.5)', width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  
  scannedNotice: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(210, 4, 45, 0.4)', justifyContent: 'center', alignItems: 'center', borderRadius: 20 },
  scannedText: { color: 'white', fontWeight: '900', fontSize: 18, letterSpacing: 1 }
});