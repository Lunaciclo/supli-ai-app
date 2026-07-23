import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Pressable, Linking } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path, Circle, Rect, Polyline, Line, Defs, LinearGradient as SvgLinearGradient, Stop, G, Ellipse } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import Mascot from '../../components/Mascot';
import { useAppStore } from '../../context/AppContext';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';

const COLORS = {
  bg: '#F5F2EC', w: '#FFFFFF', bk: '#141210', mu: '#8A8480', mu2: '#B8B4AE',
  bo: '#E8E3DA', bo2: '#D8D3CA', ac: '#2D6A4F', ac2: '#40916C', acl: '#74C69D',
  acxl: '#B8D4C0', am: '#F0D090', am2: '#E8850A', co: '#F0C4B0', in: '#C8C4E8',
  pur: '#8B7FD4', red: '#E24B4A', blue: '#5B9BD5',
};

const ITEM_COLORS = ['#C8C4E8', '#40916C', '#5B9BD5', '#F0D090', '#F0C4B0', '#2D6A4F', '#8B7FD4'];

function SuplItem({ name, meta, color, done, onToggle }: { name: string, meta: string, color: string, done: boolean, onToggle: () => void }) {
  const scale = useSharedValue(1);
  const handlePress = () => {
    scale.value = withSpring(0.95, { damping: 12 }, () => {
      scale.value = withSpring(1, { damping: 10 });
    });
    onToggle();
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <Pressable onPress={handlePress}>
      <Animated.View style={[styles.suplItem, done && styles.suplItemDone, animStyle]}>
        <View style={[styles.suplCapIconWrap, { backgroundColor: color + '15' }]}>
          <Svg width="14" height="18" viewBox="0 0 230 300" fill="none">
            <Path d="M56 152Q56 38 115 38Q174 38 174 152Z" fill={color} opacity={0.8} />
            <Path d="M56 152Q56 266 115 266Q174 266 174 152Z" fill={color} opacity={0.5} />
            <Rect x="52" y="144" width="126" height="16" fill={color} opacity={0.6} rx="4" />
          </Svg>
        </View>
        <View style={styles.suplInfo}>
          <Text style={[styles.suplName, done && styles.suplNameDone]}>{name}</Text>
          <Text style={styles.suplWhen}>{meta}</Text>
        </View>
        <View style={[styles.suplChk, done && styles.suplChkDone]}>
          {done && (
            <Svg width="11" height="8" viewBox="0 0 12 9" fill="none">
              <Path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

function HabitCard({ name, pts, done: initDone, renderIcon }: { name: string, pts: string, done?: boolean, renderIcon: (color: string) => React.ReactNode }) {
  const [done, setDone] = useState(initDone);
  const color = done ? COLORS.ac : COLORS.mu;
  return (
    <Pressable style={[styles.habitCard, done && styles.habitCardDone]} onPress={() => setDone(!done)}>
      {renderIcon(color)}
      <Text style={[styles.habitName, done && styles.habitNameDone]}>{name}</Text>
      <Text style={[styles.habitPts, done && styles.habitPtsDone]}>{pts}</Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const [proxDone, setProxDone] = useState(false);
  const { protocol, streak, checkedToday, toggleCheck } = useAppStore();

  const totalToday = protocol?.length ?? 0;
  const doneToday = checkedToday.length;
  const pct = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;
  const ringDashArray = `${(pct / 100) * 126} 126`; // Circumference of r=20 is ~125.6

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.hdr}>
          <View>
            <Text style={styles.hdrGreeting}>Bom dia,</Text>
            <Text style={styles.hdrName}>Supli Ai</Text>
          </View>
          <View style={styles.hdrRight}>
            <View style={styles.streakPill}>
              <Svg width="14" height="17" viewBox="0 0 230 300" fill="none">
                <Defs>
                  <SvgLinearGradient id="mgt" x1="0" y1="0" x2="1" y2="1">
                    <Stop offset="0%" stopColor="#8B7FD4" />
                    <Stop offset="60%" stopColor="#5B9BD5" />
                    <Stop offset="100%" stopColor="#74C69D" />
                  </SvgLinearGradient>
                  <SvgLinearGradient id="mgb" x1="0" y1="0" x2="0.5" y2="1">
                    <Stop offset="0%" stopColor="#74C69D" />
                    <Stop offset="100%" stopColor="#40916C" />
                  </SvgLinearGradient>
                </Defs>
                <Path d="M56 152Q56 266 115 266Q174 266 174 152Z" fill="url(#mgb)" />
                <Rect x="52" y="144" width="126" height="14" fill="#0a1a0f" rx="4" />
                <Path d="M56 152Q56 38 115 38Q174 38 174 152Z" fill="url(#mgt)" />
              </Svg>
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.streakNum}>{streak}</Text>
                <Text style={styles.streakLbl}>dias</Text>
              </View>
              <View style={styles.streakDivider} />
              <View>
                <Text style={styles.streakSub}>Sequência</Text>
                <Text style={styles.streakSub}>perfeita</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.notifBtn}>
              <Svg width="15" height="16" viewBox="0 0 16 17" fill="none">
                <Path d="M8 1C8 1 3 3.5 3 9V12L1 13.5V14.5H15V13.5L13 12V9C13 3.5 8 1 8 1Z" fill="#111" />
                <Path d="M6.3 14.5C6.5 15.4 7.2 16 8 16C8.8 16 9.5 15.4 9.7 14.5H6.3Z" fill="#111" />
                <Circle cx="12" cy="3.5" r="2.5" fill="#E24B4A" />
              </Svg>
            </TouchableOpacity>
          </View>
        </View>

        {/* Mascot + Tips */}
        <LinearGradient colors={['#1B4332', '#2D6A4F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.mascoteCard}>
          <View style={styles.mcSvgWrap}>
            <Mascot size={80} animate mood="happy" />
          </View>
          <View style={styles.mcMsg}>
            <Text style={styles.mcEy}>DICA DO DIA</Text>
            <Text style={styles.mcTitle}>Magnésio e temperatura</Text>
            <Text style={styles.mcSub}>O <Text style={styles.mcSubB}>magnésio</Text> que você toma à noite funciona melhor com o quarto fresco. Temperatura ideal entre <Text style={styles.mcSubB}>18 e 20°C</Text>.</Text>
            <TouchableOpacity onPress={() => Linking.openURL('https://pubmed.ncbi.nlm.nih.gov/23853635/')} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 }}>
              <Svg width="12" height="12" viewBox="0 0 24 24" fill="none"><Path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="#74C69D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><Path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="#74C69D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></Svg>
              <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: COLORS.acl, textDecorationLine: 'underline' }}>Fonte: PubMed</Text>
            </TouchableOpacity>
            <View style={styles.tipNav}>
              <View style={[styles.tipDot, styles.tipDotOn]} />
              <View style={styles.tipDot} />
              <View style={styles.tipDot} />
              <View style={styles.tipDot} />
              <View style={styles.tipDot} />
            </View>
          </View>
        </LinearGradient>

        {/* Score */}
        <View style={styles.scoreBar}>
          <View style={styles.scoreRing}>
            <Svg width="48" height="48" viewBox="0 0 48 48">
              <Circle cx="24" cy="24" r="20" fill="none" stroke="#E2DDD4" strokeWidth="4.5" />
              <Circle cx="24" cy="24" r="20" fill="none" stroke="#2D6A4F" strokeWidth="4.5" strokeDasharray={ringDashArray} strokeLinecap="round" transform="rotate(-90 24 24)" />
            </Svg>
            <Text style={styles.scoreVal}>{pct}%</Text>
          </View>
          <View style={styles.scoreInfo}>
            <Text style={styles.scoreTitle}>Adesão esta semana</Text>
            <Text style={styles.scoreSubSub}>{doneToday} de {totalToday} suplementos tomados hoje</Text>
          </View>
          <View style={styles.scorePts}>
            <Text style={styles.scorePtsN}>340</Text>
            <Text style={styles.scorePtsL}>PTS</Text>
          </View>
        </View>

        {/* Próximo */}
        <View style={styles.proximo}>
          <View style={styles.proxHeader}>
            <Text style={styles.proxEy}>PRÓXIMO SUPLEMENTO</Text>
            <View style={styles.proxTimerWrap}>
              <Svg width="11" height="11" viewBox="0 0 12 12" fill="none" style={{ marginRight: 4 }}>
                <Circle cx="6" cy="6" r="5" stroke="white" strokeWidth="1.2" opacity={0.7} />
                <Path d="M6 3.5V6L7.5 7.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
              </Svg>
              <Text style={styles.proxTimer}>Em 2h 30min</Text>
            </View>
          </View>
          <View style={styles.proxBody}>
            <View style={styles.proxRow}>
              <LinearGradient colors={['#4A3A8A', '#8B7FD4']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.proxCap}>
                <Svg width="18" height="24" viewBox="0 0 230 300" fill="none">
                  <Path d="M56 152Q56 38 115 38Q174 38 174 152Z" fill="rgba(255,255,255,.35)" />
                  <Path d="M56 152Q56 266 115 266Q174 266 174 152Z" fill="rgba(255,255,255,.18)" />
                  <Rect x="52" y="144" width="126" height="16" fill="rgba(255,255,255,.25)" rx="4" />
                </Svg>
              </LinearGradient>
              <View style={styles.proxInfo}>
                <Text style={styles.proxName}>Magnésio Glicinato</Text>
                <Text style={styles.proxDose}>400mg, 1h antes de dormir, com água</Text>
              </View>
              <TouchableOpacity style={[styles.proxBtn, proxDone && { backgroundColor: COLORS.ac2 }]} onPress={() => setProxDone(true)}>
                <Text style={styles.proxBtnText}>{proxDone ? 'Tomado' : 'Tomei'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Checklist */}
        <View style={styles.secWrap}>
          <View style={styles.secLblRow}>
            <Text style={styles.secLbl}>SUPLEMENTOS DE HOJE</Text>
            <Text style={styles.secLblSub}>{doneToday}/{totalToday} ✓</Text>
          </View>

          {protocol && protocol.length > 0 ? (
            <View style={styles.suplList}>
              {protocol.map((s, i) => (
                <SuplItem
                  key={s.id}
                  name={s.name}
                  meta={`${s.timing}, ${s.dose}`}
                  color={ITEM_COLORS[i % ITEM_COLORS.length]}
                  done={checkedToday.includes(s.id)}
                  onToggle={() => toggleCheck(s.id)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🧬</Text>
              <Text style={styles.emptyText}>Conclua o quiz para ver seu protocolo</Text>
            </View>
          )}
        </View>

        {/* Hábitos */}
        <View style={styles.secWrap}>
          <View style={styles.secLblRow}>
            <Text style={styles.secLbl}>HÁBITOS DE HOJE</Text>
            <Text style={styles.secLblSub}>2/4 ✓</Text>
          </View>
          <View style={styles.habitGrid}>
            <HabitCard
              name="Sol pela manhã"
              pts="+10 pts ✓"
              done
              renderIcon={(color) => {
                const isDone = color === COLORS.ac;
                const sunColor = isDone ? '#F0D090' : COLORS.mu;
                const strokeColor = isDone ? '#E8950A' : COLORS.mu;
                return (
                  <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <Circle cx="12" cy="12" r="5" fill={sunColor} />
                    <Line x1="12" y1="1.5" x2="12" y2="4" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
                    <Line x1="12" y1="20" x2="12" y2="22.5" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
                    <Line x1="1.5" y1="12" x2="4" y2="12" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
                    <Line x1="20" y1="12" x2="22.5" y2="12" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
                    <Line x1="4.5" y1="4.5" x2="6.4" y2="6.4" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
                    <Line x1="19.5" y1="4.5" x2="17.6" y2="6.4" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
                    <Circle cx="12" cy="12" r="2.5" fill={strokeColor} opacity={isDone ? 0.25 : 0} />
                  </Svg>
                );
              }}
            />
            <HabitCard
              name="2,5L de água"
              pts="+10 pts ✓"
              done
              renderIcon={(color) => {
                const isDone = color === COLORS.ac;
                const dropColor = isDone ? '#5B9BD5' : COLORS.mu;
                const fillBg = isDone ? '#B8D4F8' : 'rgba(128,128,128,0.1)';
                return (
                  <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <Ellipse cx="12" cy="16" rx="5" ry="6" fill={fillBg} />
                    <Path d="M12 2 C10 6 7 8 7 11 C7 13.5 9.2 15.5 12 15.5 C14.8 15.5 17 13.5 17 11 C17 8 14 6 12 2Z" fill={dropColor} />
                    <Ellipse cx="10" cy="9" rx="1.5" ry="2" fill="white" opacity={isDone ? 0.5 : 0.2} transform="rotate(-20 10 9)" />
                  </Svg>
                );
              }}
            />
            <HabitCard
              name="Caminhada hoje"
              pts="+15 pts"
              renderIcon={(color) => {
                const isDone = color === COLORS.ac;
                const activeColor = isDone ? COLORS.ac : COLORS.mu;
                return (
                  <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <Circle cx="14" cy="4" r="2.2" fill={activeColor} />
                    <Path d="M8 10 L6 22" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
                    <Path d="M8 10 L13 14 L16 22" stroke={activeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <Path d="M11 10 C11 10 12 6.5 14 6.5 C16 6.5 17 8 16 10 L13 14" stroke={activeColor} strokeWidth="1.8" strokeLinecap="round" />
                    <Line x1="6.5" y1="16" x2="10" y2="15" stroke={activeColor} strokeWidth="1.8" strokeLinecap="round" />
                  </Svg>
                );
              }}
            />
            <HabitCard
              name="Dormi bem"
              pts="+10 pts"
              renderIcon={(color) => {
                const isDone = color === COLORS.ac;
                const moonColor = isDone ? '#8B7FD4' : COLORS.mu;
                const fillBg = isDone ? '#EEE8FF' : 'rgba(128,128,128,0.1)';
                return (
                  <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <Path d="M4 16 C4 11 7 7 12 7 C17 7 20 11 20 16" stroke={moonColor} strokeWidth="2" strokeLinecap="round" />
                    <Path d="M2 16 L22 16" stroke={moonColor} strokeWidth="1.5" strokeLinecap="round" />
                    <Path d="M6 16 C6 13 8.7 11 12 11 C15.3 11 18 13 18 16" fill={fillBg} />
                    <Circle cx="8" cy="14" r="1.2" fill={moonColor} opacity={isDone ? 0.5 : 0.2} />
                    <Circle cx="16" cy="14" r="1.2" fill={moonColor} opacity={isDone ? 0.5 : 0.2} />
                    <Path d="M10 19 Q12 21 14 19" stroke={moonColor} strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  </Svg>
                );
              }}
            />
          </View>
        </View>

        {/* Quiz */}
        <View style={styles.exameCard}>
          <View style={styles.exameLeft}>
            <Text style={styles.exameEy}>SEU PERFIL</Text>
            <Text style={styles.exameTitle}>Refaça o Quiz</Text>
            <Text style={styles.exameSubText}>Atualize seus objetivos de bem-estar para receber recomendações ainda mais personalizadas.</Text>
            <TouchableOpacity style={styles.exameBtn}>
              <Svg width="13" height="13" viewBox="0 0 14 14" fill="none" style={{ marginRight: 6 }}>
                <Path d="M7 1V10" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                <Path d="M3.5 4.5L7 1L10.5 4.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <Rect x="1" y="10" width="12" height="2.5" rx="1.25" fill="#fff" />
              </Svg>
              <Text style={styles.exameBtnText}>Atualizar Perfil</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.exameRight}>
            <Svg width="60" height="70" viewBox="0 0 58 68" fill="none">
              <Rect x="4" y="2" width="42" height="54" rx="6" fill="#F0F7F3" stroke="#B8D4C0" strokeWidth="1.5" />
              <Path d="M34 2L46 14H34V2Z" fill="#B8D4C0" />
              <Rect x="10" y="20" width="24" height="2.5" rx="1.5" fill="#B8D4C0" />
              <Rect x="10" y="26" width="20" height="2.5" rx="1.5" fill="#B8D4C0" />
              <Rect x="10" y="33" width="26" height="14" rx="3" fill="white" stroke="#E2DDD4" strokeWidth="1" />
              <Polyline points="13,43 17,38 21,41 25,35 29,37 33,34" stroke="#2D6A4F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <Circle cx="33" cy="34" r="2" fill="#2D6A4F" />
              <Circle cx="44" cy="54" r="13" fill="#2D6A4F" />
              <Path d="M44 46V53M44 46L41 49M44 46L47 49" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <Line x1="38" y1="57" x2="50" y2="57" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </Svg>
          </View>
        </View>

        {/* Conquista */}
        <LinearGradient colors={[COLORS.am, COLORS.co]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.conq}>
          <View style={styles.conqIconWrap}>
            <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <Path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="#E8850A" stroke="#E8850A" strokeWidth="1" strokeLinejoin="round" />
            </Svg>
          </View>
          <View style={styles.conqLeft}>
            <Text style={styles.conqEy}>PRÓXIMA CONQUISTA</Text>
            <Text style={styles.conqTitle}>2 semanas perfeitas</Text>
            <Text style={styles.conqSub}>Faltam 2 dias, você está quase lá!</Text>
          </View>
          <TouchableOpacity style={styles.conqBtn}>
            <Text style={styles.conqBtnText}>Ver todas</Text>
          </TouchableOpacity>
        </LinearGradient>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingTop: 60, paddingBottom: 40 },

  hdr: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hdrGreeting: { fontFamily: 'DMSans_500Medium', fontSize: 11, color: COLORS.mu, marginBottom: 1 },
  hdrName: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 22, color: COLORS.bk },
  hdrRight: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  streakPill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: COLORS.w, borderRadius: 14, paddingVertical: 7, paddingHorizontal: 11, borderWidth: 0.5, borderColor: COLORS.bo, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  streakNum: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16, color: COLORS.bk, lineHeight: 18 },
  streakLbl: { fontFamily: 'DMSans_700Bold', fontSize: 8, color: COLORS.mu, letterSpacing: 0.5, textTransform: 'uppercase' },
  streakDivider: { width: 1, height: 22, backgroundColor: COLORS.bo },
  streakSub: { fontFamily: 'DMSans_600SemiBold', fontSize: 9, color: COLORS.ac, lineHeight: 12 },
  notifBtn: { width: 34, height: 34, borderRadius: 12, backgroundColor: COLORS.w, borderWidth: 0.5, borderColor: COLORS.bo, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  notifDot: { position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#E24B4A', borderWidth: 1.5, borderColor: COLORS.bg },

  mascoteCard: { marginHorizontal: 20, marginBottom: 15, borderRadius: 20, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 96, overflow: 'hidden' },
  mcSvgWrap: { flexShrink: 0 },
  mcMsg: { flex: 1 },
  mcEy: { fontFamily: 'DMSans_700Bold', fontSize: 9, color: COLORS.acl, letterSpacing: 2, marginBottom: 4 },
  mcTitle: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 15, color: '#fff', marginBottom: 4 },
  mcSub: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.65)', lineHeight: 16 },
  mcSubB: { fontFamily: 'DMSans_700Bold', color: COLORS.acl },
  tipNav: { flexDirection: 'row', gap: 4, marginTop: 8 },
  tipDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: 'rgba(255,255,255,0.25)' },
  tipDotOn: { backgroundColor: COLORS.acl, width: 14 },

  scoreBar: { marginHorizontal: 20, marginBottom: 15, backgroundColor: COLORS.w, borderRadius: 16, borderWidth: 0.5, borderColor: COLORS.bo, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  scoreRing: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  scoreVal: { fontFamily: 'BricolageGrotesque_800ExtraBold', position: 'absolute', fontSize: 12, color: COLORS.ac },
  scoreInfo: { flex: 1 },
  scoreTitle: { fontFamily: 'DMSans_700Bold', fontSize: 13, color: COLORS.bk, marginBottom: 2 },
  scoreSubSub: { fontFamily: 'DMSans_500Medium', fontSize: 10, color: COLORS.mu },
  scorePts: { alignItems: 'center', backgroundColor: COLORS.am, borderRadius: 9, paddingVertical: 5, paddingHorizontal: 10 },
  scorePtsN: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 15, color: '#5A3A00', lineHeight: 16 },
  scorePtsL: { fontFamily: 'DMSans_700Bold', fontSize: 8, color: '#7A4A00', letterSpacing: 0.5 },

  proximo: { marginHorizontal: 20, marginBottom: 15, backgroundColor: COLORS.w, borderRadius: 18, borderWidth: 0.5, borderColor: COLORS.bo, overflow: 'hidden' },
  proxHeader: { backgroundColor: COLORS.ac, paddingVertical: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  proxEy: { fontFamily: 'DMSans_700Bold', fontSize: 9, letterSpacing: 2, color: 'rgba(255,255,255,0.7)' },
  proxTimerWrap: { flexDirection: 'row', alignItems: 'center' },
  proxTimer: { fontFamily: 'DMSans_700Bold', fontSize: 11, color: '#fff' },
  proxBody: { padding: 16 },
  proxRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  proxCap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  proxInfo: { flex: 1 },
  proxName: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, color: COLORS.bk },
  proxDose: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu, marginTop: 2 },
  proxBtn: { paddingVertical: 8, paddingHorizontal: 14, backgroundColor: COLORS.ac, borderRadius: 10 },
  proxBtnText: { fontFamily: 'DMSans_700Bold', color: '#fff', fontSize: 11 },

  secWrap: { marginHorizontal: 20, marginBottom: 15 },
  secLblRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  secLbl: { fontFamily: 'DMSans_700Bold', fontSize: 9, letterSpacing: 2.5, color: COLORS.ac },
  secLblSub: { fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: COLORS.mu },

  suplList: { gap: 6 },
  suplItem: { backgroundColor: COLORS.w, borderRadius: 13, borderWidth: 0.5, borderColor: COLORS.bo, paddingVertical: 10, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 10 },
  suplItemDone: { backgroundColor: '#F0F7F3', borderColor: COLORS.acl },
  suplCapIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  suplInfo: { flex: 1 },
  suplName: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 13, color: COLORS.bk },
  suplNameDone: { color: COLORS.ac },
  suplWhen: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu, marginTop: 1 },
  suplChk: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: COLORS.bo, alignItems: 'center', justifyContent: 'center' },
  suplChkDone: { backgroundColor: COLORS.ac, borderColor: COLORS.ac },

  emptyState: { alignItems: 'center', paddingVertical: 20, gap: 8 },
  emptyEmoji: { fontSize: 30 },
  emptyText: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: COLORS.mu, textAlign: 'center' },

  habitGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  habitCard: { flex: 1, minWidth: '22%', backgroundColor: COLORS.w, borderRadius: 13, borderWidth: 0.5, borderColor: COLORS.bo, paddingVertical: 10, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', gap: 5, height: 76 },
  habitCardDone: { backgroundColor: '#F0F7F3', borderColor: COLORS.acl },
  habitName: { fontFamily: 'DMSans_700Bold', fontSize: 9, color: COLORS.bk, textAlign: 'center', lineHeight: 12 },
  habitNameDone: { color: COLORS.ac },
  habitPts: { fontFamily: 'DMSans_600SemiBold', fontSize: 8, color: COLORS.mu },
  habitPtsDone: { color: COLORS.ac },

  exameCard: { marginHorizontal: 20, marginBottom: 15, backgroundColor: COLORS.w, borderRadius: 18, borderWidth: 0.5, borderColor: COLORS.bo, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12 },
  exameLeft: { flex: 1 },
  exameEy: { fontFamily: 'DMSans_700Bold', fontSize: 9, color: COLORS.ac, letterSpacing: 2, marginBottom: 4 },
  exameTitle: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, color: COLORS.bk, marginBottom: 4, lineHeight: 16 },
  exameSubText: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu, lineHeight: 14, marginBottom: 10 },
  exameBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, paddingHorizontal: 13, backgroundColor: '#2D6A4F', borderRadius: 10, alignSelf: 'flex-start' },
  exameBtnText: { fontFamily: 'DMSans_700Bold', color: '#fff', fontSize: 11 },
  exameRight: { flexShrink: 0 },

  conq: { marginHorizontal: 20, marginBottom: 20, borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10 },
  conqIconWrap: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.4)', alignItems: 'center', justifyContent: 'center' },
  conqLeft: { flex: 1 },
  conqEy: { fontFamily: 'DMSans_700Bold', fontSize: 9, letterSpacing: 1.5, color: '#7A4A00', marginBottom: 2 },
  conqTitle: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, color: '#3A2000' },
  conqSub: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: '#7A5000', marginTop: 2 },
  conqBtn: { backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10 },
  conqBtnText: { fontFamily: 'DMSans_700Bold', fontSize: 10, color: '#5A3A00' },
});
