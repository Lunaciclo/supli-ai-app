import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect, Circle, Line, Polyline, Polygon } from 'react-native-svg';
import { useAppStore } from '../../context/AppContext';

const COLORS = {
  bg: '#F5F2EC', w: '#FFFFFF', bk: '#141210', mu: '#8A8480', mu2: '#B8B4AE',
  bo: '#E8E3DA', bo2: '#D8D3CA', ac: '#2D6A4F', ac2: '#40916C', acl: '#74C69D',
  acxl: '#B8D4C0', am: '#F0D090', am2: '#E8850A', co: '#F0C4B0', in: '#C8C4E8',
  pur: '#8B7FD4', red: '#E24B4A', blue: '#5B9BD5',
};

function SettingRow({ iconBg, icon, title, sub, rightText, rightArrow, toggleOn, danger }: any) {
  return (
    <View style={styles.menuItem}>
      <View style={[styles.mico, { backgroundColor: iconBg }]}>
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.mname, danger && { color: '#C0392B' }]}>{title}</Text>
        {sub && <Text style={styles.msub}>{sub}</Text>}
      </View>
      {rightArrow && <Text style={[styles.marr, danger && { color: '#E8A0A0' }]}>›</Text>}
      {toggleOn !== undefined && (
        <View style={[styles.tog, toggleOn ? {} : styles.togOff]}>
          <View style={styles.tok} />
        </View>
      )}
    </View>
  );
}

export default function PerfilScreen() {
  const router = useRouter();
  const { streak } = useAppStore();

  const handleRefazQuiz = () => {
    Alert.alert('Refazer quiz?', 'Seu protocolo atual será substituído por um novo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Refazer', onPress: () => router.replace('/onboarding') },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* HERO */}
        <LinearGradient colors={['#EDF7F2', '#EEE8FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.profileHero}>
          <View style={styles.avatar}>
            <Svg width="36" height="45" viewBox="0 0 230 300" fill="none">
              <Path d="M56 152Q56 266 115 266Q174 266 174 152Z" fill="#40916C" />
              <Rect x="52" y="144" width="126" height="16" fill="#0a1a0f" rx="5" />
              <Path d="M56 152Q56 38 115 38Q174 38 174 152Z" fill="#74C69D" />
              <Path d="M66 108Q86 93 106 108" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" />
              <Path d="M124 108Q144 93 164 108" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" />
              <Path d="M88 132Q115 152 142 132" fill="white" />
            </Svg>
          </View>
          <Text style={styles.pName}>Supli Ai</Text>
          {/* <Text style={styles.pEmail}>daniele@email.com</Text> */}
          <View style={styles.pBadges}>
            <View style={styles.pBadge}>
              <View style={styles.pbIco}>
                <Svg width="14" height="17" viewBox="0 0 230 300" fill="none"><Path d="M56 152Q56 266 115 266Q174 266 174 152Z" fill="#40916C" /><Rect x="52" y="144" width="126" height="14" fill="#0a1a0f" rx="4" /><Path d="M56 152Q56 38 115 38Q174 38 174 152Z" fill="#74C69D" /></Svg>
              </View>
              <Text style={styles.pbN}>{streak}</Text>
              <Text style={styles.pbL}>dias</Text>
            </View>
            <View style={styles.pBadge}>
              <View style={styles.pbIco}>
                <Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Path d="M12 22L2 9L6 3H18L22 9L12 22Z" fill="#C8C4E8" stroke="#8B7FD4" strokeWidth="1.2" /><Path d="M2 9H22M6 3L9 9L12 3L15 9L18 3" stroke="#8B7FD4" strokeWidth="1" fill="none" /></Svg>
              </View>
              <Text style={[styles.pbN, { color: '#6A5AB0' }]}>Nv 3</Text>
              <Text style={styles.pbL}>Dedicada</Text>
            </View>
            <View style={styles.pBadge}>
              <View style={styles.pbIco}>
                <Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Polygon points="12,2 15.5,8.5 22.5,9.5 17.5,14.5 18.8,21.5 12,18 5.2,21.5 6.5,14.5 1.5,9.5 8.5,8.5" fill="#EDF6F1" stroke="#2D6A4F" strokeWidth="1.5" strokeLinejoin="round" /></Svg>
              </View>
              <Text style={[styles.pbN, { color: COLORS.ac }]}>340</Text>
              <Text style={styles.pbL}>pontos</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.mainCont}>
          {/* PLANO REMOVIDO PARA APROVAÇÃO APPLE 
          <View style={styles.sec}>
            <Text style={styles.secLbl}>MEU PLANO</Text>
            <View style={styles.planCard}>
              <Text style={styles.planEy}>Plano atual</Text>
              <Text style={styles.planTitle}>Supli AI Anual</Text>
              <Text style={styles.planSub}>Renova em 15 de janeiro de 2027</Text>
              <View style={styles.planRow}>
                <View>
                  <Text style={styles.planPrice}>R$89,90</Text>
                  <Text style={styles.planPeriod}>por ano</Text>
                </View>
                <TouchableOpacity style={styles.planBtn}>
                  <Text style={styles.planBtnText}>Gerenciar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          */}
          {/* PROTOCOLO */}
          <View style={styles.sec}>
            <Text style={styles.secLbl}>MEU PROTOCOLO</Text>
            <TouchableOpacity onPress={() => router.push('/protocol')}>
              <SettingRow
                iconBg="#EDF6F1"
                icon={<Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Path d="M10 3H5C4.4 3 4 3.4 4 4V20C4 20.6 4.4 21 5 21H19C19.6 21 20 20.6 20 20V10L14 3H10Z" fill="#B8D4C0" stroke="#2D6A4F" strokeWidth="1.2" /><Path d="M14 3V10H20" stroke="#2D6A4F" strokeWidth="1.2" fill="none" /><Line x1="8" y1="13" x2="16" y2="13" stroke="#2D6A4F" strokeWidth="1.5" strokeLinecap="round" /><Line x1="8" y1="16" x2="13" y2="16" stroke="#2D6A4F" strokeWidth="1.5" strokeLinecap="round" /></Svg>}
                title="Ver protocolo completo"
                sub="7 suplementos personalizados"
                rightArrow
              />
            </TouchableOpacity>
            <SettingRow
              iconBg="#E6F4FF"
              icon={<Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Rect x="4" y="10" width="16" height="11" rx="3" fill="#B8D4C0" stroke="#5B9BD5" strokeWidth="1.2" /><Path d="M8 10V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V10" stroke="#5B9BD5" strokeWidth="1.5" strokeLinecap="round" /><Circle cx="12" cy="15" r="2" fill="#5B9BD5" /></Svg>}
              title="Meus exames"
              sub="4 biomarcadores monitorados"
              rightArrow
            />

            <TouchableOpacity style={styles.quizCard} onPress={handleRefazQuiz}>
              <View style={styles.quizIco}>
                <Svg width="20" height="20" viewBox="0 0 24 24" fill="none"><Path d="M12 3C8 3 4 7 4 12C4 15 6 18 9 20" stroke="#C0BDB8" strokeWidth="1.5" strokeLinecap="round" /><Path d="M12 3C16 3 20 7 20 12C20 15 18 18 15 20" stroke="#C0BDB8" strokeWidth="1.5" strokeLinecap="round" /><Path d="M9 20C10 20.7 11 21 12 21C13 21 14 20.7 15 20" stroke="#C0BDB8" strokeWidth="1.5" strokeLinecap="round" /><Path d="M12 7V11L14.5 13" stroke="#C0BDB8" strokeWidth="1.5" strokeLinecap="round" /></Svg>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quizTitle}>Refazer o quiz</Text>
                <Text style={styles.quizSub}>Atualiza seu protocolo a cada 90 dias.</Text>
                <View style={styles.quizPill}>
                  <Svg width="9" height="9" viewBox="0 0 12 12" fill="none"><Circle cx="6" cy="6" r="5" stroke="#888" strokeWidth="1.2" /><Path d="M6 3.5V6L7.5 7.5" stroke="#888" strokeWidth="1.2" strokeLinecap="round" /></Svg>
                  <Text style={styles.quizPillText}>Disponível em 68 dias</Text>
                </View>
                <View style={styles.quizBar}><View style={styles.quizBarFill} /></View>
              </View>
            </TouchableOpacity>
          </View>

          {/* CONFIGURAÇÕES */}
          <View style={styles.sec}>
            <Text style={styles.secLbl}>CONFIGURAÇÕES</Text>
            <SettingRow
              iconBg={COLORS.bg}
              icon={<Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Path d="M18 8C18 6.4 17.4 5 16.4 4C15.4 3 14 2.3 12.5 2" stroke="#888" strokeWidth="1.4" strokeLinecap="round" /><Path d="M8 3C5.2 3 3 5.2 3 8C3 9.4 3.6 10.7 4.5 11.6L4 20H20L19.5 11.6C20.4 10.7 21 9.4 21 8C21 5.2 18.8 3 16 3H8Z" stroke="#888" strokeWidth="1.3" fill="none" /></Svg>}
              title="Lembretes"
              sub="6 ativos"
              toggleOn={true}
            />
            <SettingRow
              iconBg={COLORS.bg}
              icon={<Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Path d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2S2 6.5 2 12S6.5 22 12 22Z" stroke="#888" strokeWidth="1.3" fill="none" /><Path d="M12 8V12M12 16H12.01" stroke="#888" strokeWidth="1.8" strokeLinecap="round" /></Svg>}
              title="Notificações push"
              sub="Lembretes e dicas do dia"
              toggleOn={true}
            />
            <SettingRow
              iconBg={COLORS.bg}
              icon={<Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Circle cx="12" cy="8" r="4" stroke="#888" strokeWidth="1.3" /><Path d="M4 20C4 16.7 7.6 14 12 14S20 16.7 20 20" stroke="#888" strokeWidth="1.4" strokeLinecap="round" /></Svg>}
              title="Dados pessoais"
              sub="Nome, e-mail e senha"
              rightArrow
            />
          </View>

          {/* AVISOS */}
          <View style={styles.sec}>
            <Text style={styles.secLbl}>AVISOS LEGAIS</Text>
            <View style={{ backgroundColor: COLORS.w, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: COLORS.bo }}>
              <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 11, color: COLORS.bk, marginBottom: 4 }}>Aviso Médico</Text>
              <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu, lineHeight: 14 }}>
                O Supli AI fornece informações apenas para fins educacionais e não substitui aconselhamento, diagnóstico ou tratamento médico profissional. Consulte sempre seu médico antes de iniciar qualquer protocolo de suplementação.
              </Text>
            </View>
          </View>

          {/* SUPORTE */}
          <View style={styles.sec}>
            <Text style={styles.secLbl}>SUPORTE</Text>
            <SettingRow
              iconBg={COLORS.bg}
              icon={<Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Path d="M12 22C17.5 22 22 17.5 22 12S17.5 2 12 2 2 6.5 2 12S6.5 22 12 22Z" stroke="#888" strokeWidth="1.3" fill="none" /><Path d="M12 8V12M12 16H12.01" stroke="#888" strokeWidth="1.8" strokeLinecap="round" /></Svg>}
              title="Central de ajuda"
              sub="Dúvidas sobre o protocolo"
              rightArrow
            />
            <SettingRow
              iconBg="#FEECEC"
              icon={<Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" stroke="#C0392B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>}
              title="Sair da conta"
              rightArrow
              danger
            />
            <TouchableOpacity onPress={() => {
              Alert.alert('Excluir conta', 'Tem certeza que deseja apagar todos os seus dados? Esta ação é irreversível.', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Excluir', style: 'destructive' },
              ]);
            }}>
              <SettingRow
                iconBg="#FEECEC"
                icon={<Svg width="18" height="18" viewBox="0 0 24 24" fill="none"><Path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" stroke="#C0392B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>}
                title="Excluir conta"
                sub="Apagar todos os dados"
                rightArrow
                danger
              />
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingBottom: 40 },

  profileHero: { paddingTop: 80, paddingHorizontal: 20, paddingBottom: 24, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: COLORS.bo },
  avatar: { width: 68, height: 68, borderRadius: 22, backgroundColor: COLORS.ac, alignItems: 'center', justifyContent: 'center', marginBottom: 12, shadowColor: COLORS.ac, shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 5 },
  pName: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 19, color: COLORS.bk, marginBottom: 1 },
  pEmail: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu, marginBottom: 16 },
  pBadges: { flexDirection: 'row', justifyContent: 'center', gap: 7, width: '100%' },
  pBadge: { backgroundColor: COLORS.w, borderRadius: 13, borderWidth: 1, borderColor: COLORS.bo, paddingVertical: 8, paddingHorizontal: 10, alignItems: 'center', gap: 3, flex: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 1 },
  pbIco: { height: 20, alignItems: 'center', justifyContent: 'center' },
  pbN: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16, color: COLORS.bk, lineHeight: 16 },
  pbL: { fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: COLORS.mu },

  mainCont: { paddingHorizontal: 20, paddingTop: 10 },
  sec: { paddingVertical: 12 },
  secLbl: { fontFamily: 'DMSans_700Bold', fontSize: 10, letterSpacing: 1.5, color: COLORS.ac, marginBottom: 10 },

  /* PLANO STYLES (REMOVIDO PARA APPLE)
  planCard: { backgroundColor: COLORS.bk, borderRadius: 16, padding: 16, overflow: 'hidden' },
  planEy: { fontFamily: 'DMSans_700Bold', fontSize: 10, color: COLORS.acl, letterSpacing: 1.5, marginBottom: 2 },
  planTitle: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 15, color: '#fff', marginBottom: 2 },
  planSub: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.5)', marginBottom: 12 },
  planRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  planPrice: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 20, color: '#fff' },
  planPeriod: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.5)' },
  planBtn: { paddingVertical: 7, paddingHorizontal: 14, backgroundColor: COLORS.ac, borderRadius: 9 },
  planBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 10, color: '#fff' },
  */

  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.bo },
  mico: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  mname: { fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: COLORS.bk },
  msub: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: COLORS.mu, marginTop: 1 },
  marr: { fontFamily: 'DMSans_400Regular', fontSize: 16, color: COLORS.bo2 },

  tog: { width: 36, height: 20, borderRadius: 10, backgroundColor: COLORS.ac, justifyContent: 'center', paddingHorizontal: 2 },
  togOff: { backgroundColor: COLORS.bo },
  tok: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 3, elevation: 2, alignSelf: 'flex-end' },

  quizCard: { backgroundColor: COLORS.w, borderRadius: 13, borderWidth: 1, borderColor: COLORS.bo, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 11, opacity: 0.55, marginTop: 4 },
  quizIco: { width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  quizTitle: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 13, color: COLORS.bk, marginBottom: 2 },
  quizSub: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: COLORS.mu, lineHeight: 14, marginBottom: 6 },
  quizPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 100, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.bo, alignSelf: 'flex-start' },
  quizPillText: { fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: COLORS.mu },
  quizBar: { height: 3, backgroundColor: COLORS.bo, borderRadius: 2, marginTop: 8, overflow: 'hidden' },
  quizBarFill: { height: '100%', width: '22%', backgroundColor: COLORS.ac, borderRadius: 2 },
});
