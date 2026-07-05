import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  Linking,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { theme } from '../../../constants/theme';
import { useAppStore } from '../../../context/AppContext';
import { scanBarcode, scanPhoto } from '../../../services/scanOrchestrator';
import { analyzeMealPlate } from '../../../services/mealAnalysis';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');
const FRAME_SIZE = width * 0.72;

type ScanMode = 'barcode' | 'label' | 'meal';

export default function ScanHubScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const { quizAnswers } = useAppStore();

  const [mode, setMode] = useState<ScanMode>('barcode');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Analisando...');
  
  // Barcode scanning state
  const [scanning, setScanning] = useState(true);
  const lastScan = useRef<string | null>(null);

  const [showConsentModal, setShowConsentModal] = useState(false);
  const [hasConsentCache, setHasConsentCache] = useState(true); // Default to true to prevent flash

  React.useEffect(() => {
    checkConsent();
  }, []);

  const checkConsent = async () => {
    const consent = await AsyncStorage.getItem('ai_consent');
    if (!consent) {
      setHasConsentCache(false);
      setShowConsentModal(true);
    }
  };

  const acceptConsent = async () => {
    await AsyncStorage.setItem('ai_consent', 'true');
    setHasConsentCache(true);
    setShowConsentModal(false);
  };

  // Take photo or pick image from gallery
  const handleImageCapture = async (source: 'camera' | 'gallery') => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      if (!hasConsentCache) {
        setShowConsentModal(true);
        return;
      }
      
      let result;
      if (source === 'camera') {
        const cameraPerm = await ImagePicker.requestCameraPermissionsAsync();
        if (!cameraPerm.granted) {
          Alert.alert('Câmera necessária', 'Precisamos da permissão da câmera para tirar fotos dos rótulos.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: false,
          quality: 0.8,
        });
      } else {
        const galleryPerm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!galleryPerm.granted) {
          Alert.alert('Galeria necessária', 'Precisamos da permissão para selecionar fotos.');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: false,
          quality: 0.8,
        });
      }

      if (result.canceled || !result.assets?.[0]?.uri) return;
      const selectedUri = result.assets[0].uri;

      setLoading(true);
      setLoadingMessage(mode === 'label' ? 'Analisando tabela com Gemini IA...' : 'Analisando calorias e macros...');

      // Resize image to max 1024 width and get base64 (saves api bandwidth, improves speed)
      const manipulated = await ImageManipulator.manipulateAsync(
        selectedUri,
        [{ resize: { width: 1024 } }],
        { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );

      const base64Str = manipulated.base64;
      if (!base64Str) throw new Error('Falha ao processar base64 da imagem.');

      if (mode === 'label') {
        const product = await scanPhoto(base64Str);
        setLoading(false);
        if (product) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          // Navigate dynamically depending on supplement flag
          if (product.isSupplement) {
            router.push({
              pathname: '/scanner/supplement-result' as any,
              params: { productData: JSON.stringify(product) }
            });
          } else {
            router.push({
              pathname: '/scanner/result' as any,
              params: { productData: JSON.stringify(product) }
            });
          }
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Alert.alert(
            'Falha na Análise',
            'Não conseguimos ler a imagem com nitidez. Tente tirar a foto novamente com foco e iluminação adequados.',
            [{ text: 'OK' }]
          );
        }
      } else if (mode === 'meal') {
        const goals = quizAnswers?.goals || [];
        const diet = quizAnswers?.diet || 'balanced';
        const mealResult = await analyzeMealPlate(base64Str, goals, diet);
        setLoading(false);
        
        if (mealResult) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.push({
            pathname: '/scanner/meal-result' as any,
            params: { mealData: JSON.stringify(mealResult) }
          });
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Alert.alert(
            'Erro de Leitura',
            'Não foi possível analisar o seu prato. Tente fotografar toda a comida com clareza.',
            [{ text: 'OK' }]
          );
        }
      }
    } catch (error) {
      console.error('Image capture error:', error);
      setLoading(false);
      Alert.alert('Erro', 'Algo deu errado ao processar a imagem.');
    }
  };

  // Barcode scanner trigger
  const handleBarcodeScanned = async ({ data }: BarcodeScanningResult) => {
    if (!scanning || loading || data === lastScan.current) return;
    lastScan.current = data;
    setScanning(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // ── Detect URL-type QR codes (linko.page, http/https links, etc.) ──
    const isUrl = /^https?:\/\//i.test(data);
    if (isUrl) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'QR Code detectado',
        'Este QR Code contém um link. Deseja abri-lo no navegador?',
        [
          {
            text: 'Não',
            style: 'cancel',
            onPress: () => { setScanning(true); lastScan.current = null; }
          },
          {
            text: 'Abrir Link',
            onPress: () => {
              Linking.openURL(data).catch(() => {
                Alert.alert('Erro', 'Não foi possível abrir o link.');
              });
              setScanning(true);
              lastScan.current = null;
            }
          }
        ]
      );
      return;
    }

    // ── Standard barcode product lookup ──
    setLoading(true);
    setLoadingMessage('Buscando produto no banco...');

    const product = await scanBarcode(data);
    setLoading(false);

    if (product) {
      // Direct navigation to Result screen
      if (product.isSupplement) {
        router.push({
          pathname: '/scanner/supplement-result' as any,
          params: { productData: JSON.stringify(product) }
        });
      } else {
        router.push({
          pathname: '/scanner/result' as any,
          params: { productData: JSON.stringify(product) }
        });
      }
    } else {
      // Barcode not found in Cache / OFF
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Produto não encontrado',
        `O código ${data} não está catalogado na base de dados.\n\nDeseja tirar uma foto do rótulo de ingredientes para analisar com IA?`,
        [
          { text: 'Não', onPress: () => { setScanning(true); lastScan.current = null; } },
          {
            text: 'Tirar Foto',
            onPress: () => {
              setMode('label');
              setScanning(true);
              lastScan.current = null;
            }
          }
        ]
      );
    }
  };

  // Permission views
  if (!permission) {
    return <View style={styles.center}><ActivityIndicator color={theme.accent} /></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <StatusBar style="light" />
        <Ionicons name="camera-outline" size={52} color={theme.grayLight} />
        <Text style={styles.permTitle}>Acesso à Câmera</Text>
        <Text style={styles.permSub}>Precisamos de acesso para escanear os códigos de barra ou tirar fotos do rótulo.</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Continuar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Barcode Camera Layer */}
      {mode === 'barcode' && (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          onBarcodeScanned={scanning ? handleBarcodeScanned : undefined}
          barcodeScannerSettings={{
            barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'qr'],
          }}
        />
      )}

      {/* Dark tint overlay for non-barcode mode */}
      {mode !== 'barcode' && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#161513' }]} />
      )}

      {/* Overlay framing for Barcode scanner */}
      {mode === 'barcode' && (
        <View style={styles.overlay}>
          <View style={[styles.overlaySection, { flex: 1.2 }]} />
          <View style={styles.overlayMiddle}>
            <View style={[styles.overlaySection, { width: (width - FRAME_SIZE) / 2 }]} />
            <View style={styles.frame}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
              <View style={styles.scanLine} />
            </View>
            <View style={[styles.overlaySection, { width: (width - FRAME_SIZE) / 2 }]} />
          </View>
          <View style={[styles.overlaySection, { flex: 2 }]} />
        </View>
      )}

      {/* Header Panel */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Supli Scan IA</Text>
      </View>

      {/* Mode Selectors */}
      <View style={styles.modeTabs}>
        <TouchableOpacity
          style={[styles.tab, mode === 'barcode' && styles.tabActive]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setMode('barcode');
            setScanning(true);
            lastScan.current = null;
          }}
        >
          <Ionicons name="barcode-outline" size={16} color={mode === 'barcode' ? theme.white : theme.grayLight} />
          <Text style={[styles.tabText, mode === 'barcode' && styles.tabTextActive]}>Código de Barras</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, mode === 'label' && styles.tabActive]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setMode('label');
          }}
        >
          <Ionicons name="document-text-outline" size={16} color={mode === 'label' ? theme.white : theme.grayLight} />
          <Text style={[styles.tabText, mode === 'label' && styles.tabTextActive]}>Foto do Rótulo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, mode === 'meal' && styles.tabActive]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setMode('meal');
          }}
        >
          <Ionicons name="restaurant-outline" size={16} color={mode === 'meal' ? theme.white : theme.grayLight} />
          <Text style={[styles.tabText, mode === 'meal' && styles.tabTextActive]}>Meu Prato</Text>
        </TouchableOpacity>
      </View>

      {/* Dynamic Content Views */}
      <View style={styles.contentWrap}>
        {mode === 'barcode' && (
          <View style={styles.hintWrap}>
            <Text style={styles.hint}>Aponte o celular para o código de barras</Text>
            <Text style={styles.subHint}>Instantâneo e 100% gratuito</Text>
          </View>
        )}

        {mode === 'label' && (
          <View style={styles.aiPanel}>
            <View style={styles.aiIconCircle}>
              <Ionicons name="sparkles" size={32} color={theme.accentLight} />
            </View>
            <Text style={styles.aiTitle}>Análise Avançada de Rótulo</Text>
            <Text style={styles.aiDesc}>
              Caso o produto não tenha código de barras, tire uma foto clara da lista de ingredientes ou tabela nutricional para gerar o score instantaneamente.
            </Text>

            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.captureBtn} onPress={() => handleImageCapture('camera')}>
                <Ionicons name="camera" size={24} color={theme.white} />
                <Text style={styles.captureBtnText}>Tirar Foto</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.galleryBtn} onPress={() => handleImageCapture('gallery')}>
                <Ionicons name="images" size={22} color={theme.accentLight} />
                <Text style={styles.galleryBtnText}>Galeria</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {mode === 'meal' && (
          <View style={styles.aiPanel}>
            <View style={[styles.aiIconCircle, { backgroundColor: 'rgba(139, 127, 212, 0.15)' }]}>
              <Ionicons name="restaurant" size={32} color={theme.purple} />
            </View>
            <Text style={styles.aiTitle}>Análise do Meu Prato</Text>
            <Text style={styles.aiDesc}>
              Fotografe seu prato de refeição completa para que a Inteligência Artificial calcule calorias, carboidratos, gorduras e forneça dicas alinhadas com seu protocolo de suplementos e metas.
            </Text>

            <View style={styles.actionRow}>
              <TouchableOpacity style={[styles.captureBtn, { backgroundColor: theme.purple }]} onPress={() => handleImageCapture('camera')}>
                <Ionicons name="camera" size={24} color={theme.white} />
                <Text style={styles.captureBtnText}>Fotografar Prato</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={[styles.galleryBtn, { borderColor: theme.purple }]} onPress={() => handleImageCapture('gallery')}>
                <Ionicons name="images" size={22} color={theme.purple} />
                <Text style={[styles.galleryBtnText, { color: theme.purple }]}>Galeria</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* AI Processing Loading Overlay */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={theme.accent} style={{ marginBottom: 12 }} />
            <Text style={styles.loadingTitle}>{loadingMessage}</Text>
            <Text style={styles.loadingSubtitle}>
              Isso pode levar alguns segundos. Nossa IA está processando imagens e consultando bancos científicos.
            </Text>
          </View>
        </View>
      )}

      {/* AI Consent Modal */}
      <Modal visible={showConsentModal} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons name="shield-checkmark" size={32} color={theme.accent} />
              <Text style={styles.modalTitle}>Privacidade e Uso de IA</Text>
            </View>
            <ScrollView style={styles.modalScroll}>
              <Text style={styles.modalText}>
                O Supli usa Inteligência Artificial (Google Gemini AI e Anthropic Claude) para analisar fotos dos seus pratos e rótulos de suplementos e gerar recomendações de saúde.
              </Text>
              <Text style={styles.modalSubtitle}>O que é coletado e enviado?</Text>
              <Text style={styles.modalText}>
                • <Text style={{ fontFamily: 'DMSans_700Bold' }}>Imagens:</Text> Apenas as fotos que você tira com a câmera ou seleciona da galeria.{'\n'}
                • <Text style={{ fontFamily: 'DMSans_700Bold' }}>Dados Pessoais:</Text> Seus objetivos nutricionais informados no app (ex: hipertrofia, emagrecimento).
              </Text>
              <Text style={styles.modalSubtitle}>Por que precisamos disso?</Text>
              <Text style={styles.modalText}>
                Esses dados são enviados aos nossos parceiros de IA <Text style={{ fontFamily: 'DMSans_700Bold' }}>(Google e Anthropic)</Text> exclusivamente para identificar alimentos, calcular calorias, analisar rótulos e fornecer recomendações dietéticas personalizadas para você.
              </Text>
              <Text style={styles.modalSubtitle}>Como seus dados são protegidos?</Text>
              <Text style={styles.modalText}>
                • <Text style={{ fontFamily: 'DMSans_700Bold' }}>Nenhuma imagem ou dado seu é usado para treinar os modelos de IA.</Text>{'\n'}
                • Os dados são descartados após a geração do resultado do seu scan.{'\n'}
                • Ao clicar em "Eu Concordo", você autoriza o compartilhamento destes dados estritamente para esta finalidade, de acordo com nossa Política de Privacidade.
              </Text>
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalBtnDecline} onPress={() => {
                setShowConsentModal(false);
                router.back();
              }}>
                <Text style={styles.modalBtnDeclineText}>Recusar e Voltar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnAccept} onPress={acceptConsent}>
                <Text style={styles.modalBtnAcceptText}>Eu Concordo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const CORNER_SIZE = 24;
const CORNER_THICK = 3.5;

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
  permTitle: {
    fontFamily: 'BricolageGrotesque_800ExtraBold',
    fontSize: 22,
    color: theme.black,
    textAlign: 'center',
  },
  permSub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: theme.gray,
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
  permBtnText: { fontFamily: 'DMSans_700Bold', color: theme.white, fontSize: 16 },
  backBtn: { paddingVertical: 12 },
  backBtnText: { fontFamily: 'DMSans_600SemiBold', color: theme.grayLight, fontSize: 15 },

  // Overlays
  overlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'column',
  },
  overlaySection: {
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  overlayMiddle: {
    flexDirection: 'row',
    height: FRAME_SIZE,
  },
  frame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    position: 'relative',
  },
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 12,
    right: 12,
    height: 2.5,
    backgroundColor: theme.accentLight,
    opacity: 0.8,
    borderRadius: 2,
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
    borderTopLeftRadius: 8,
  },
  cornerTR: {
    top: 0, right: 0,
    borderTopWidth: CORNER_THICK, borderRightWidth: CORNER_THICK,
    borderTopRightRadius: 8,
  },
  cornerBL: {
    bottom: 0, left: 0,
    borderBottomWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK,
    borderBottomLeftRadius: 8,
  },
  cornerBR: {
    bottom: 0, right: 0,
    borderBottomWidth: CORNER_THICK, borderRightWidth: CORNER_THICK,
    borderBottomRightRadius: 8,
  },

  // Header UI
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
    justifyContent: 'center',
    zIndex: 10,
  },
  headerTitle: {
    fontFamily: 'DMSans_700Bold',
    color: theme.white,
    fontSize: 17,
  },

  // Tabs
  modeTabs: {
    position: 'absolute',
    top: 116,
    left: 20,
    right: 20,
    height: 46,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 23,
    flexDirection: 'row',
    padding: 3,
    zIndex: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  tab: {
    flex: 1,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  tabText: {
    fontFamily: 'DMSans_600SemiBold',
    color: theme.grayLight,
    fontSize: 12,
  },
  tabTextActive: {
    fontFamily: 'DMSans_700Bold',
    color: theme.white,
  },

  // Content wraps
  contentWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 64,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  hintWrap: {
    alignItems: 'center',
    marginBottom: 80,
    gap: 4,
  },
  hint: {
    fontFamily: 'DMSans_700Bold',
    color: theme.white,
    fontSize: 15,
    textAlign: 'center',
  },
  subHint: {
    fontFamily: 'DMSans_400Regular',
    color: theme.grayLight,
    fontSize: 13,
    textAlign: 'center',
  },

  // AI Panels (modes label / meal)
  aiPanel: {
    backgroundColor: 'rgba(25, 24, 23, 0.95)',
    borderRadius: theme.radius.xl,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  aiIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(116, 198, 157, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  aiTitle: {
    fontFamily: 'BricolageGrotesque_800ExtraBold',
    color: theme.white,
    fontSize: 18,
    marginBottom: 8,
  },
  aiDesc: {
    fontFamily: 'DMSans_400Regular',
    color: '#D2CFC9',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  captureBtn: {
    flex: 2,
    backgroundColor: theme.accent,
    borderRadius: theme.radius.full,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: theme.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  captureBtnText: {
    fontFamily: 'DMSans_700Bold',
    color: theme.white,
    fontSize: 14,
  },
  galleryBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: theme.accentLight,
    borderRadius: theme.radius.full,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  galleryBtnText: {
    fontFamily: 'DMSans_700Bold',
    color: theme.accentLight,
    fontSize: 14,
  },

  // Loading Screen
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 100,
  },
  loadingCard: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 28,
    width: '100%',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  loadingTitle: {
    fontFamily: 'BricolageGrotesque_800ExtraBold',
    color: theme.black,
    fontSize: 16,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontFamily: 'DMSans_400Regular',
    color: theme.gray,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 8,
  },

  // Consent Modal
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: theme.bg,
    borderRadius: theme.radius.xl,
    padding: 24,
    maxHeight: height * 0.8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  modalTitle: {
    fontFamily: 'BricolageGrotesque_800ExtraBold',
    color: theme.white,
    fontSize: 22,
    textAlign: 'center',
  },
  modalScroll: {
    marginVertical: 8,
  },
  modalSubtitle: {
    fontFamily: 'DMSans_700Bold',
    color: theme.accentLight,
    fontSize: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  modalText: {
    fontFamily: 'DMSans_400Regular',
    color: theme.grayLight,
    fontSize: 14,
    lineHeight: 22,
  },
  modalActions: {
    marginTop: 24,
    gap: 12,
  },
  modalBtnAccept: {
    backgroundColor: theme.accent,
    paddingVertical: 16,
    borderRadius: theme.radius.full,
    alignItems: 'center',
  },
  modalBtnAcceptText: {
    fontFamily: 'DMSans_700Bold',
    color: theme.white,
    fontSize: 16,
  },
  modalBtnDecline: {
    backgroundColor: 'transparent',
    paddingVertical: 14,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.gray,
  },
  modalBtnDeclineText: {
    fontFamily: 'DMSans_600SemiBold',
    color: theme.grayLight,
    fontSize: 15,
  },
});
