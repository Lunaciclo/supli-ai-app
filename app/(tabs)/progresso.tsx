import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect, Circle, Polyline, Line, Defs, RadialGradient, Stop, Ellipse } from 'react-native-svg';
import { useAppStore } from '../../context/AppContext';

const COLORS = {
  bg: '#F5F2EC', w: '#FFFFFF', bk: '#141210', mu: '#8A8480', mu2: '#B8B4AE',
  bo: '#E8E3DA', bo2: '#D8D3CA', ac: '#2D6A4F', ac2: '#40916C', acl: '#74C69D',
  acxl: '#B8D4C0', am: '#F0D090', am2: '#E8850A', co: '#F0C4B0', in: '#C8C4E8',
  pur: '#8B7FD4', red: '#E24B4A', blue: '#5B9BD5',
};

function StreakHero({ streak }: { streak: number }) {
  return (
    <LinearGradient colors={['#122318', '#1B4332', '#2D6A4F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.streakHero}>
      <View style={styles.shLeft}>
        <Text style={styles.shNum}>{streak}</Text>
        <Text style={styles.shLbl}>dias de sequência</Text>
        <Text style={styles.shSub}>Melhor sequência: 18 dias</Text>
      </View>
      <View style={styles.shRight}>
        <View style={styles.shBadge}>
          <View>
            <Text style={styles.shBadgeN}>340</Text>
            <Text style={styles.shBadgeL}>VitaPoints</Text>
          </View>
          <Svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <Path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="#F0D090" />
          </Svg>
        </View>
        <View style={styles.shBadge}>
          <View>
            <Text style={styles.shBadgeN}>Nível 3</Text>
            <Text style={styles.shBadgeL}>Dedicada</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

function WeekRow() {
  const days = [
    { name: 'Seg', state: 'done', text: '✓' },
    { name: 'Ter', state: 'done', text: '✓' },
    { name: 'Qua', state: 'done', text: '✓' },
    { name: 'Qui', state: 'partial', text: '5/7' },
    { name: 'Sex', state: 'done', text: '✓' },
    { name: 'Sáb', state: 'today', text: 'Hj' },
    { name: 'Dom', state: 'empty', text: '' },
  ];

  return (
    <View style={styles.weekRow}>
      {days.map((d, i) => {
        let circleStyle = [styles.dayCircle, styles[`dayCircle_${d.state}` as keyof typeof styles] as any];
        let textStyle = [styles.dayText, styles[`dayText_${d.state}` as keyof typeof styles] as any];
        return (
          <View key={i} style={styles.dayCol}>
            <Text style={styles.dayLbl}>{d.name}</Text>
            <View style={circleStyle}>
              <Text style={textStyle}>{d.text}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function BarChart() {
  const bars = [
    { val: '90%', h: '90%', color: COLORS.ac, lbl: 'S1' },
    { val: '75%', h: '75%', color: COLORS.ac, lbl: 'S2' },
    { val: '85%', h: '85%', color: COLORS.ac, lbl: 'S3' },
    { val: '78%', h: '78%', color: COLORS.acl, lbl: 'S4', opacity: 0.8 },
  ];
  return (
    <View style={styles.barChart}>
      {bars.map((b, i) => (
        <View key={i} style={styles.barW}>
          <Text style={styles.barVal}>{b.val}</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { height: b.h as any, backgroundColor: b.color, opacity: b.opacity || 1 }]} />
          </View>
          <Text style={styles.barLbl}>{b.lbl}</Text>
        </View>
      ))}
    </View>
  );
}

function ScoreCard({ lbl, val, delta, fill, color, deltaColor }: any) {
  return (
    <View style={styles.scoreCard}>
      <Text style={styles.scLbl}>{lbl}</Text>
      <Text style={styles.scVal}>{val} <Text style={styles.scValEm}>/100</Text></Text>
      <Text style={[styles.scDelta, { color: deltaColor }]}>{delta}</Text>
      <View style={styles.scBar}>
        <View style={[styles.scBarFill, { width: fill, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function BioItem({ color, name, sub, num, unit, status, sClass }: any) {
  let sStyle = styles.s_ok;
  let sText = COLORS.ac;
  if (sClass === 's-low') { sStyle = styles.s_low; sText = '#C0392B'; }
  if (sClass === 's-att') { sStyle = styles.s_att; sText = '#B7860A'; }

  return (
    <View style={styles.bioItem}>
      <View style={[styles.bioDot, { backgroundColor: color }]} />
      <View style={styles.bioInfo}>
        <Text style={styles.bioName}>{name}</Text>
        <Text style={styles.bioSub}>{sub}</Text>
      </View>
      <View style={styles.bioRight}>
        <Text style={styles.bioNum}>{num} <Text style={styles.bioUnit}>{unit}</Text></Text>
        <View style={sStyle}>
          <Text style={[styles.s_text, { color: sText }]}>{status}</Text>
        </View>
      </View>
    </View>
  );
}

function BadgeCard({ bg, name, sub, locked, renderIcon }: any) {
  return (
    <View style={[styles.badgeCard, locked && styles.badgeCardLocked]}>
      <View style={[styles.badgeIco, { backgroundColor: bg }]}>
        {renderIcon()}
      </View>
      <Text style={styles.badgeName}>{name}</Text>
      <Text style={styles.badgeSub}>{sub}</Text>
    </View>
  );
}

export default function ProgressoScreen() {
  const { streak } = useAppStore();
  const [period, setPeriod] = useState('7d');

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.progHdr}>
        <View>
          <Text style={styles.progTitle}>Progresso</Text>
          <Text style={styles.progSub}>Supli Ai, continue assim!</Text>
        </View>
        <View style={styles.periodRow}>
          {['7d', '30d', '90d'].map((p) => (
            <TouchableOpacity key={p} style={[styles.pp, period === p && styles.ppOn]} onPress={() => setPeriod(p)}>
              <Text style={[styles.ppText, period === p && styles.ppTextOn]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <StreakHero streak={streak} />

        <View style={styles.sec}>
          <View style={styles.secLblRow}>
            <Text style={styles.secLbl}>ESTA SEMANA</Text>
            <Text style={styles.secLblSpan}>5/7 dias completos</Text>
          </View>
          <WeekRow />
        </View>

        <View style={[styles.sec, styles.secAlt]}>
          <View style={styles.secLblRow}>
            <Text style={styles.secLbl}>ADESÃO SEMANAL</Text>
            <Text style={styles.secLblSpan}>média 82%</Text>
          </View>
          <BarChart />
        </View>

        <View style={styles.sec}>
          <Text style={styles.secLbl}>SCORES DE SAÚDE</Text>
          <View style={styles.scoreGrid}>
            <ScoreCard lbl="Energia" val="68" fill="68%" delta="↑ +12 este mês" color={COLORS.ac} deltaColor="#2D9E6A" />
            <ScoreCard lbl="Sono" val="74" fill="74%" delta="↑ +8 este mês" color={COLORS.pur} deltaColor={COLORS.pur} />
            <ScoreCard lbl="Bem-estar" val="61" fill="61%" delta="↑ +5 este mês" color={COLORS.co} deltaColor="#E8850A" />
            <ScoreCard lbl="Hábitos" val="82" fill="82%" delta="↑ +18 este mês" color={COLORS.am} deltaColor="#B7860A" />
          </View>
        </View>

        <View style={[styles.sec, styles.secAlt]}>
          <View style={styles.secLblRow}>
            <Text style={styles.secLbl}>BIOMARCADORES</Text>
            <Text style={styles.secLblSpan}>Último exame: 10 abr</Text>
          </View>
          <BioItem color={COLORS.ac} name="Vitamina D" sub="Faixa funcional: 50–80 ng/mL" num="42" unit="ng/mL" status="Atenção" sClass="s-att" />
          <BioItem color={COLORS.pur} name="Ferritina" sub="Faixa funcional: 50–150 ng/mL" num="28" unit="ng/mL" status="Baixo" sClass="s-low" />
          <BioItem color={COLORS.blue} name="HOMA-IR" sub="Faixa funcional: abaixo de 2,5" num="1.8" unit="" status="Ótimo" sClass="s-ok" />
          <BioItem color={COLORS.am2} name="PCR Ultrassensível" sub="Faixa funcional: abaixo de 1,0" num="0.7" unit="mg/L" status="Ótimo" sClass="s-ok" />
        </View>

        <View style={[styles.sec, { borderBottomWidth: 0 }]}>
          <View style={styles.secLblRow}>
            <Text style={styles.secLbl}>CONQUISTAS</Text>
            <Text style={styles.secLblSpan}>4 de 12</Text>
          </View>
          <View style={styles.badgeGrid}>
            <BadgeCard bg="#EDF6F1" name="1ª semana" sub="7 dias" renderIcon={() => (
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none"><Path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="#2D6A4F" /></Svg>
            )} />
            <BadgeCard bg="#FFF8E6" name="Consistente" sub="10 dias" renderIcon={() => (
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none"><Path d="M9 18C9 18 4 15 4 10C4 7.2 6 5 8.5 5C10.2 5 11.5 5.9 12 7C12.5 5.9 13.8 5 15.5 5C18 5 20 7.2 20 10C20 15 15 18 12 21Z" fill="#E8850A" /></Svg>
            )} />
            <BadgeCard bg="#EEE8FF" name="Biohacker" sub="Exame enviado" renderIcon={() => (
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none"><Path d="M12 22L2 9L6 3H18L22 9L12 22Z" fill="#C8C4E8" stroke="#8B7FD4" strokeWidth="1.2" /></Svg>
            )} />
            <BadgeCard bg="#E6F1FB" name="Em evolução" sub="Score +20" renderIcon={() => (
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none"><Rect x="3" y="10" width="4" height="11" rx="1.5" fill="#5B9BD5" /><Rect x="10" y="6" width="4" height="15" rx="1.5" fill="#5B9BD5" /><Rect x="17" y="2" width="4" height="19" rx="1.5" fill="#5B9BD5" /></Svg>
            )} />
            <BadgeCard locked bg={COLORS.bg} name="2 semanas" sub="Faltam 2 dias" renderIcon={() => (
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none"><Rect x="7" y="11" width="10" height="10" rx="2" stroke="#C0BDB8" strokeWidth="1.5" /><Path d="M9 11V8C9 6.3 10.3 5 12 5C13.7 5 15 6.3 15 8V11" stroke="#C0BDB8" strokeWidth="1.5" /></Svg>
            )} />
            <BadgeCard locked bg={COLORS.bg} name="30 dias" sub="Faltam 18" renderIcon={() => (
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none"><Rect x="7" y="11" width="10" height="10" rx="2" stroke="#C0BDB8" strokeWidth="1.5" /><Path d="M9 11V8C9 6.3 10.3 5 12 5C13.7 5 15 6.3 15 8V11" stroke="#C0BDB8" strokeWidth="1.5" /></Svg>
            )} />
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  progHdr: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.bg },
  progTitle: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 20, color: COLORS.bk },
  progSub: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu, marginTop: 1 },
  periodRow: { flexDirection: 'row', gap: 4 },
  pp: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 100, borderWidth: 1, borderColor: COLORS.bo, backgroundColor: COLORS.w },
  ppOn: { backgroundColor: COLORS.ac, borderColor: COLORS.ac },
  ppText: { fontFamily: 'DMSans_600SemiBold', fontSize: 9, color: COLORS.mu },
  ppTextOn: { color: '#fff' },

  scroll: { paddingBottom: 40 },

  streakHero: { marginHorizontal: 20, marginBottom: 15, borderRadius: 20, paddingVertical: 20, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', gap: 12, overflow: 'hidden' },
  shLeft: { flex: 1, zIndex: 2 },
  shNum: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 38, color: '#fff', lineHeight: 40 },
  shLbl: { fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  shSub: { fontFamily: 'DMSans_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.88)', marginTop: 2 },
  shRight: { zIndex: 2, alignItems: 'flex-end', gap: 7 },
  shBadge: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10, paddingVertical: 5, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 5 },
  shBadgeN: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, color: '#fff', lineHeight: 16 },
  shBadgeL: { fontFamily: 'DMSans_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.75)', lineHeight: 11 },

  sec: { paddingVertical: 15, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: COLORS.bo },
  secAlt: { backgroundColor: COLORS.bg },
  secLblRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  secLbl: { fontFamily: 'DMSans_700Bold', fontSize: 10, letterSpacing: 1.5, color: COLORS.ac },
  secLblSpan: { fontFamily: 'DMSans_500Medium', fontSize: 11, color: COLORS.mu },

  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 4, flex: 1 },
  dayLbl: { fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: COLORS.mu },
  dayCircle: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: 'DMSans_700Bold', fontSize: 10 },
  dayCircle_done: { backgroundColor: COLORS.ac },
  dayText_done: { color: '#fff' },
  dayCircle_partial: { backgroundColor: COLORS.acxl },
  dayText_partial: { color: COLORS.ac },
  dayCircle_today: { backgroundColor: COLORS.am, borderWidth: 2, borderColor: COLORS.am2 },
  dayText_today: { color: '#5A3A00' },
  dayCircle_empty: { backgroundColor: COLORS.w, borderWidth: 1, borderColor: COLORS.bo },
  dayText_empty: { color: COLORS.mu2 },

  barChart: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 82, paddingHorizontal: 2 },
  barW: { flex: 1, alignItems: 'center' },
  barVal: { fontFamily: 'DMSans_700Bold', fontSize: 10, color: COLORS.ac, marginBottom: 4 },
  barTrack: { height: 60, width: '100%', backgroundColor: COLORS.bo, borderRadius: 4, justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 4 },
  barLbl: { fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: COLORS.mu, marginTop: 4 },

  scoreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 10 },
  scoreCard: { width: '48.5%', backgroundColor: COLORS.w, borderRadius: 13, padding: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  scLbl: { fontFamily: 'DMSans_600SemiBold', fontSize: 10, color: COLORS.mu, textTransform: 'uppercase', letterSpacing: 0.5 },
  scVal: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 20, color: COLORS.bk, marginTop: 2 },
  scValEm: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu },
  scDelta: { fontFamily: 'DMSans_600SemiBold', fontSize: 9, marginTop: 2 },
  scBar: { height: 3, backgroundColor: COLORS.bo, borderRadius: 2, marginTop: 6, overflow: 'hidden' },
  scBarFill: { height: '100%' },

  bioItem: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: COLORS.bo },
  bioDot: { width: 9, height: 9, borderRadius: 4.5 },
  bioInfo: { flex: 1 },
  bioName: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 12, color: COLORS.bk },
  bioSub: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu, marginTop: 1 },
  bioRight: { alignItems: 'flex-end' },
  bioNum: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 13, color: COLORS.bk },
  bioUnit: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu },
  s_ok: { backgroundColor: '#EDF6F1', borderRadius: 100, paddingVertical: 3, paddingHorizontal: 8, marginTop: 3 },
  s_low: { backgroundColor: '#FEECEC', borderRadius: 100, paddingVertical: 3, paddingHorizontal: 8, marginTop: 3 },
  s_att: { backgroundColor: '#FEF8E6', borderRadius: 100, paddingVertical: 3, paddingHorizontal: 8, marginTop: 3 },
  s_text: { fontFamily: 'DMSans_700Bold', fontSize: 10 },

  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 10 },
  badgeCard: { width: '31%', backgroundColor: COLORS.w, borderRadius: 13, padding: 10, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  badgeCardLocked: { opacity: 0.4 },
  badgeIco: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  badgeName: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 10, color: COLORS.bk, textAlign: 'center' },
  badgeSub: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: COLORS.mu, textAlign: 'center' },
});
