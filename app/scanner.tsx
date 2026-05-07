import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';

const { width } = Dimensions.get('window');
const FRAME_SIZE = width * 0.7;

interface ProductResult {
  barcode: string;
  name: string;
  brand: string;
  ingredients: string;
  found: boolean;
}

async function lookupBarcode(code: string): Promise<ProductResult> {
  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${code}.json`,
      { headers: { 'User-Agent': 'SupliAI/1.0' } }
    );
    const json = await res.json();
    if (json.status === 1 && json.product) {
      const p = json.product;
      return {
        barcode: code,
        name: p.product_name || p.product_name_en || 'Produto sem nome',
        brand: p.brands || '—',
        ingredients: p.ingredients_text || p.ingredients_text_en || 'Sem informações',
        found: true,
      };
    }
  } catch (_) {}
  return {
    barcode: code,
    name: 'Produto não encontrado',
    brand: '—',
    ingredients: '—',
    found: false,
  };
}

export default function ScannerScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProductResult | null>(null);
  const lastScan = useRef<string | null>(null);

  const handleBarcode = async ({ data }: BarcodeScanningResult) => {
    if (!scanning || loading || data === lastScan.current) return;
    lastScan.current = data;
    setScanning(false);
    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const product = await lookupBarcode(data);
    setLoading(false);
    setResult(product);
  };

  const reset = () => {
    lastScan.current = null;
    setResult(null);
    setScanning(true);
  };

  // Permission not determined yet
  if (!permission) {
    return <View style={styles.center}><ActivityIndicator color={theme.accent} /></View>;
  }

  // Permission denied
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <StatusBar style="light" />
        <Ionicons name="camera-outline" size={52} color={theme.grayLight} />
        <Text style={styles.permTitle}>Câmera necessária</Text>
        <Text style={styles.permSub}>Precisamos acessar a câmera para escanear suplementos</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Permitir câmera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Camera */}
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        onBarcodeScanned={scanning ? handleBarcode : undefined}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'qr'],
        }}
      />

      {/* Dark overlay with cutout */}
      <View style={styles.overlay}>
        {/* Top dark */}
        <View style={[styles.overlaySection, { flex: 1 }]} />

        {/* Middle row */}
        <View style={styles.overlayMiddle}>
          <View style={[styles.overlaySection, { width: (width - FRAME_SIZE) / 2 }]} />

          {/* Scan frame */}
          <View style={styles.frame}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
            {loading && (
              <View style={styles.frameLoading}>
                <ActivityIndicator color={theme.white} size="large" />
              </View>
            )}
            {scanning && !loading && (
              <View style={styles.scanLine} />
            )}
          </View>

          <View style={[styles.overlaySection, { width: (width - FRAME_SIZE) / 2 }]} />
        </View>

        {/* Bottom dark */}
        <View style={[styles.overlaySection, { flex: 1 }]} />
      </View>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={22} color={theme.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Escanear suplemento</Text>
        <View style={{ width: 42 }} />
      </View>

      {/* Hint */}
      {scanning && !loading && (
        <View style={styles.hintWrap}>
          <Text style={styles.hint}>Aponte para o código de barras do suplemento</Text>
        </View>
      )}

      {/* Result sheet */}
      {result && (
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />

          {result.found ? (
            <>
              <View style={styles.sheetBadge}>
                <Ionicons name="checkmark-circle" size={16} color={theme.accent} />
                <Text style={styles.sheetBadgeText}>Produto encontrado</Text>
              </View>
              <Text style={styles.sheetName}>{result.name}</Text>
              <Text style={styles.sheetBrand}>{result.brand}</Text>

              <View style={styles.sheetRow}>
                <Ionicons name="barcode-outline" size={14} color={theme.grayLight} />
                <Text style={styles.sheetMeta}>{result.barcode}</Text>
              </View>

              {result.ingredients !== '—' && (
                <View style={styles.ingredientsBox}>
                  <Text style={styles.ingredientsLabel}>Ingredientes</Text>
                  <Text style={styles.ingredientsText} numberOfLines={4}>
                    {result.ingredients}
                  </Text>
                </View>
              )}

              <View style={styles.sheetActions}>
                <TouchableOpacity style={styles.sheetBtnOutline} onPress={reset}>
                  <Ionicons name="scan-outline" size={16} color={theme.accent} />
                  <Text style={styles.sheetBtnOutlineText}>Novo scan</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.sheetBtnPrimary}
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    Alert.alert(
                      'Adicionado!',
                      `${result.name} foi salvo. Consulte seu farmacêutico ou médico antes de adicionar ao protocolo.`,
                      [{ text: 'OK', onPress: () => router.back() }]
                    );
                  }}
                >
                  <Ionicons name="add" size={16} color={theme.white} />
                  <Text style={styles.sheetBtnPrimaryText}>Adicionar ao protocolo</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={[styles.sheetBadge, styles.sheetBadgeWarn]}>
                <Ionicons name="alert-circle" size={16} color={theme.warning} />
                <Text style={[styles.sheetBadgeText, { color: theme.warning }]}>
                  Não encontrado na base
                </Text>
              </View>
              <Text style={styles.sheetName}>Código: {result.barcode}</Text>
              <Text style={styles.sheetBrand}>
                Produto não encontrado no Open Food Facts
              </Text>
              <TouchableOpacity style={[styles.sheetBtnPrimary, { marginTop: 16 }]} onPress={reset}>
                <Ionicons name="scan-outline" size={16} color={theme.white} />
                <Text style={styles.sheetBtnPrimaryText}>Tentar novamente</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </View>
  );
}

const CORNER_SIZE = 24;
const CORNER_THICK = 3;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'column',
  },
  overlaySection: {
    backgroundColor: 'rgba(0,0,0,0.62)',
  },
  overlayMiddle: {
    flexDirection: 'row',
    height: FRAME_SIZE,
  },
  frame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    position: 'relative',
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 10,
    right: 10,
    height: 2,
    backgroundColor: theme.accentLight,
    opacity: 0.8,
    borderRadius: 1,
  },
  frameLoading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },

  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: theme.white,
  },
  cornerTL: {
    top: 0, left: 0,
    borderTopWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 0, right: 0,
    borderTopWidth: CORNER_THICK, borderRightWidth: CORNER_THICK,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 0, left: 0,
    borderBottomWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 0, right: 0,
    borderBottomWidth: CORNER_THICK, borderRightWidth: CORNER_THICK,
    borderBottomRightRadius: 4,
  },

  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: theme.white,
    fontSize: 17,
    fontWeight: '700',
  },

  hintWrap: {
    position: 'absolute',
    bottom: 260,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hint: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: 40,
  },

  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    gap: 10,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    backgroundColor: theme.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 8,
  },
  sheetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.accentPale,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
  },
  sheetBadgeWarn: { backgroundColor: '#FEF3C7' },
  sheetBadgeText: {
    fontSize: 12,
    color: theme.accent,
    fontWeight: '700',
  },
  sheetName: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.5,
  },
  sheetBrand: {
    fontSize: 14,
    color: theme.grayLight,
    fontWeight: '500',
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sheetMeta: {
    fontSize: 13,
    color: theme.grayLight,
    fontFamily: 'monospace',
  },
  ingredientsBox: {
    backgroundColor: theme.bg,
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: theme.border,
  },
  ingredientsLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.grayLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  ingredientsText: {
    fontSize: 12,
    color: theme.gray,
    lineHeight: 18,
  },
  sheetActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  sheetBtnOutline: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: theme.accent,
    borderRadius: theme.radius.full,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  sheetBtnOutlineText: {
    color: theme.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  sheetBtnPrimary: {
    flex: 1,
    backgroundColor: theme.accent,
    borderRadius: theme.radius.full,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  sheetBtnPrimaryText: {
    color: theme.white,
    fontSize: 14,
    fontWeight: '700',
  },

  permTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.black,
    textAlign: 'center',
  },
  permSub: {
    fontSize: 15,
    color: theme.grayLight,
    textAlign: 'center',
    lineHeight: 22,
  },
  permBtn: {
    backgroundColor: theme.accent,
    borderRadius: theme.radius.full,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 8,
  },
  permBtnText: { color: theme.white, fontSize: 16, fontWeight: '700' },
  backBtn: { paddingVertical: 12 },
  backBtnText: { color: theme.grayLight, fontSize: 15, fontWeight: '600' },
});
