# Supli AI — UI Icon Library
## All SVG Icons Used in the App

**Total icons:** 36  
**Format:** Raw SVG — copy and paste directly into React Native (via `react-native-svg`) or HTML  
**Date:** May 2026  

---

## HOW TO USE IN REACT NATIVE

Install the package:
```bash
npm install react-native-svg
npx expo install react-native-svg
```

Wrap each SVG using the `SvgXml` component:
```javascript
import { SvgXml } from 'react-native-svg';

const MyIcon = () => (
  <SvgXml
    xml={`<svg ...>...</svg>`}
    width="24"
    height="24"
  />
);
```

Or convert SVGs to React Native components using:  
https://react-svgr.com/playground/?native=true

---

## COLOR PALETTE (CSS Variables)

| Variable | Hex | Usage |
|---|---|---|
| `--bg` | `#F5F2EC` | App background |
| `--w` | `#ffffff` | Card background |
| `--bk` | `#111111` | Primary text |
| `--mu` | `#888888` | Muted text |
| `--bo` | `#E2DDD4` | Borders |
| `--ac` | `#2D6A4F` | Primary green (CTA, active) |
| `--ac2` | `#40916C` | Secondary green |
| `--acl` | `#74C69D` | Light green (accents) |
| `--in` | `#C8C4E8` | Indigo/purple |
| `--am` | `#F0D090` | Amber/gold |
| `--co` | `#F0C4B0` | Coral/peach |
| `--pur` | `#8B7FD4` | Purple |
| `--sg` | `#B8D4C0` | Soft green |

---

## TYPOGRAPHY

| Font | Weight | Usage |
|---|---|---|
| Bricolage Grotesque | 700, 800 | All headings, numbers, titles |
| Inter | 400, 500, 600, 700 | Body text, labels, descriptions |

Google Fonts import:
```
https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Inter:wght@400;500;600;700&display=swap
```

---

## MASCOT SVG (Supli AI Capsule Character)

The mascot is a capsule with eyes and expressions. It has multiple states:
- `normal` — default floating animation
- `happy` — eyes curved up, big smile (used when habits are completed)
- `strong` — frowning brows, muscular arm (used for workout habit)
- `sleep` — closed eyes, sleeping hat (used for sleep habit)
- `celebrate` — big smile, confetti (used when all habits are done)

**Mascot JavaScript function (generates SVG based on expression state):**

```javascript
function mascoteSVG(face){
  const faces={
    normal:`<ellipse cx="86" cy="110" rx="20" ry="22" fill="white"/><ellipse cx="144" cy="110" rx="20" ry="22" fill="white"/><ellipse cx="86" cy="112" rx="13" ry="14" fill="url(#mig)"/><ellipse cx="144" cy="112" rx="13" ry="14" fill="url(#mig)"/><ellipse cx="86" cy="113" rx="8" ry="8.5" fill="#060e08"/><ellipse cx="144" cy="113" rx="8" ry="8.5" fill="#060e08"/><ellipse cx="91" cy="107" rx="5" ry="4.5" fill="white" opacity=".92"/><ellipse cx="149" cy="107" rx="5" ry="4.5" fill="white" opacity=".92"/><path d="M68 92Q79 86 97 90" stroke="rgba(255,255,255,.75)" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M133 90Q151 86 162 92" stroke="rgba(255,255,255,.75)" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M90 135Q115 152 140 135" fill="white"/>`,
  };
  return `<svg width="62" height="78" viewBox="0 0 230 300" fill="none">
    <defs>
      <linearGradient id="mct" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8B7FD4"/><stop offset="60%" stop-color="#5B9BD5"/><stop offset="100%" stop-color="#74C69D"/></linearGradient>
      <linearGradient id="mcb" x1="0" y1="0" x2=".5" y2="1"><stop offset="0%" stop-color="#74C69D"/><stop offset="100%" stop-color="#40916C"/></linearGradient>
      <radialGradient id="mig" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#2D6A4F"/><stop offset="100%" stop-color="#081C15"/></radialGradient>
      <filter id="mfs"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="rgba(0,0,0,.18)"/></filter>
    </defs>
    <g filter="url(#mfs)">
      <path d="M56 152Q56 266 115 266Q174 266 174 152Z" fill="url(#mcb)"/>
      <rect x="52" y="144" width="126" height="16" fill="#0a1a0f" rx="5"/>
      <path d="M56 152Q56 38 115 38Q174 38 174 152Z" fill="url(#mct)"/>
    </g>
    ${faces[face]||faces.normal}
    <path d="M58 132Q26 124 20 140Q14 158 32 157Q44 156 56 147" fill="url(#mct)"/>
    <ellipse cx="18" cy="150" rx="13" ry="10" fill="url(#mct)" transform="rotate(-12,18,150)"/>
    <path d="M172 132Q204 124 210 140Q216 158 198 157Q186 156 174 147" fill="url(#mcb)"/>
    <ellipse cx="92" cy="261" rx="24" ry="11" fill="url(#mcb)" opacity=".9"/>
    <ellipse cx="138" cy="261" rx="24" ry="11" fill="url(#mcb)" opacity=".9"/>
  </svg>`;
}

const TIPS=[
  {ey:'Dica do dia',title:'Magnésio e temperatura',sub:'O <b>magnésio</b> que você toma à noite funciona melhor com o quarto fresco. Temperatura ideal entre <b>18 e 20°C</b>.'},
  {ey:'Biohacking',title:'Luz solar nos primeiros 30 min',sub:'Ancora o <b>cortisol</b> e melhora o sono à noite. Potencializa a vitamina D do seu protocolo.'},
  {ey:'Biohacking',title:'Jejum de 12h ativa a autofagia',sub:'Seu <b>NAC em jejum</b> pela manhã está perfeitamente alinhado com esse processo de limpeza celular.'},
  {ey:'Estilo de vida',title:'Respiração 4-7-8',sub:'Inspira 4s, segura 7s, expira 8s. Reduz <b>cortisol</b> em minutos e potencializa o magnésio à noite.'},
  {ey:'Nutrição',title:'Caldo de ossos 2x por semana',sub:'Fornece glicina e colágeno naturais que <b>complementam o Verisol</b> do seu protocolo.'},
];
let tc=0;
function nextTip(){
  tc=(tc+1)%TIPS.length;
  const t=TIPS[tc];
  document.getElementById('mc-ey').textContent=t.ey;
  document.getElementById('mc-title').textContent=t.title;
  document.getElementById('mc-sub').innerHTML=t.sub;
  document.querySelectorAll('.tip-dot').forEach((d,i)=>d.classList.toggle('on',i===tc));
}

```

**Mascot animation CSS:**
```css
@keyframes mF {
  0%, 100% { transform: translateY(0) rotate(-.8deg); }
  50% { transform: translateY(-6px) rotate(.8deg); }
}
@keyframes mPump {
  0%, 100% { transform: scale(1); }
  30% { transform: scale(1.12); }
  60% { transform: scale(.96); }
}
@keyframes mSleep {
  0%, 100% { transform: rotate(-2deg) translateY(0); }
  50% { transform: rotate(2deg) translateY(-3px); }
}
@keyframes mCelebrate {
  0%, 100% { transform: translateY(0) rotate(0); }
  25% { transform: translateY(-10px) rotate(-5deg); }
  75% { transform: translateY(-10px) rotate(5deg); }
}
```

---

## BOTTOM NAVIGATION

### `nav_home`
**Description:** Home tab — house icon, active state fills #2D6A4F  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3L21 10.5V20C21 20.6 20.6 21 20 21H15V15H9V21H4C3.4 21 3 20.6 3 20V10.5Z" fill="#2D6A4F"/><rect x="9" y="15" width="6" height="6" rx="1" fill="#74C69D"/></svg>
```

---

### `nav_progress`
**Description:** Progress tab — bar chart with trend line  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3" y="13" width="4" height="8" rx="1.5" fill="#888"/><rect x="10" y="8" width="4" height="13" rx="1.5" fill="#888"/><rect x="17" y="11" width="4" height="10" rx="1.5" fill="#888"/><polyline points="3,12 9,6.5 15,9.5 21,4.5" stroke="#888" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="21" cy="4.5" r="2" fill="#888"/></svg>
```

---

### `nav_wellness`
**Description:** Wellness tab — heart with leaf detail  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 3.5 15.5 3.5 9.5C3.5 6.9 5.7 5 8.2 5C10 5 11.5 5.9 12.3 7.3C13 5.9 14.6 5 16.4 5C18.9 5 21 6.9 21 9.5C21 15.5 12 21 12 21Z" fill="#888"/><path d="M9.5 10Q12 7.5 14.5 10Q12 15.5 9.5 10Z" fill="white" opacity=".7"/></svg>
```

---

### `nav_profile`
**Description:** Profile tab — person silhouette  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" fill="#888"/><path d="M4 20C4 16.7 7.6 14 12 14C16.4 14 20 16.7 20 20" stroke="#888" stroke-width="2" stroke-linecap="round"/></svg>
```

---

## HEADER

### `streak_fire`
**Description:** Streak fire icon — gradient gold/orange flame SVG  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="16" height="20" viewBox="0 0 18 22" fill="none">
     <path d="M9 0C9 0 13 5 12.5 8.5C14.5 6.5 15 4 15 4C15 4 18 7.5 17 12C16.2 15.8 13 18.5 9 19C5 18.5 1.8 15.8 1 12C0 7.5 3 4 3 4C3 4 3.5 6.5 5.5 8.5C5 5 9 0 9 0Z" fill="url(#fg)"/>
     <path d="M9 8C9 8 11 10.5 10.8 13C11.8 12 12 10.5 12 10.5C12 10.5 14 12 13.5 14.5C13 16.5 11.2 17.5 9 17.5C6.8 17.5 5 16.5 4.5 14.5C4 12 6 10.5 6 10.5C6 10.5 6.2 12 7.2 13C7 10.5 9 8 9 8Z" fill="white" opacity=".5"/>
     <defs><linearGradient id="fg" x1="9" y1="0" x2="9" y2="19" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#F0D090"/><stop offset="100%" stop-color="#E8850A"/></linearGradient></defs>
    </svg>
```

---

### `notification_bell`
**Description:** Notification bell with red dot badge  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="15" height="16" viewBox="0 0 16 17" fill="none"><path d="M8 1C8 1 3 3.5 3 9V12L1 13.5V14.5H15V13.5L13 12V9C13 3.5 8 1 8 1Z" fill="#111"/><path d="M6.3 14.5C6.5 15.4 7.2 16 8 16C8.8 16 9.5 15.4 9.7 14.5H6.3Z" fill="#111"/><circle cx="12" cy="3.5" r="2.5" fill="#E24B4A"/></svg>
```

---

## HOME SCREEN

### `score_ring`
**Description:** Circular progress ring for weekly adherence score  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="none" stroke="#E2DDD4" stroke-width="4.5"/><circle cx="24" cy="24" r="20" fill="none" stroke="#2D6A4F" stroke-width="4.5" stroke-dasharray="94 126" stroke-linecap="round"/></svg>
```

---

### `clock_timer`
**Description:** Clock icon for supplement countdown timer  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="11" height="11" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="white" stroke-width="1.2" opacity=".7"/><path d="M6 3.5V6L7.5 7.5" stroke="white" stroke-width="1.2" stroke-linecap="round"/></svg>
```

---

### `capsule_supplement`
**Description:** Mini capsule icon for supplement list items  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="18" height="24" viewBox="0 0 230 300" fill="none"><path d="M56 152Q56 38 115 38Q174 38 174 152Z" fill="rgba(255,255,255,.35)"/><path d="M56 152Q56 266 115 266Q174 266 174 152Z" fill="rgba(255,255,255,.18)"/><rect x="52" y="144" width="126" height="16" fill="rgba(255,255,255,.25)" rx="4"/></svg>
```

---

### `checkmark`
**Description:** Checkmark for supplement/habit completion  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="11" height="8" viewBox="0 0 12 9" fill="none"><path d="M1 4L4.5 7.5L11 1" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
```

---

### `upload_arrow`
**Description:** Upload arrow for 'Send exam' button  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1V10" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M3.5 4.5L7 1L10.5 4.5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="1" y="10" width="12" height="2.5" rx="1.25" fill="#fff"/></svg>
```

---

### `exam_document`
**Description:** Blood exam document icon with chart line  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="60" height="70" viewBox="0 0 58 68" fill="none">
    <rect x="4" y="2" width="42" height="54" rx="6" fill="#F0F7F3" stroke="#B8D4C0" stroke-width="1.5"/>
    <path d="M34 2L46 14H34V2Z" fill="#B8D4C0"/>
    <rect x="10" y="20" width="24" height="2.5" rx="1.5" fill="#B8D4C0"/>
    <rect x="10" y="26" width="20" height="2.5" rx="1.5" fill="#B8D4C0"/>
    <rect x="10" y="33" width="26" height="14" rx="3" fill="white" stroke="#E2DDD4" stroke-width="1"/>
    <polyline points="13,43 17,38 21,41 25,35 29,37 33,34" stroke="#2D6A4F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="33" cy="34" r="2" fill="#2D6A4F"/>
    <circle cx="44" cy="54" r="13" fill="#2D6A4F"/>
    <path d="M44 46V53M44 46L41 49M44 46L47 49" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="38" y1="57" x2="50" y2="57" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
   </svg>
```

---

### `trophy_star`
**Description:** Trophy star for achievements card  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="#E8850A" stroke="#E8850A" stroke-width="1" stroke-linejoin="round"/></svg>
```

---

## HABIT ICONS

### `habit_sun`
**Description:** Morning sun — rays circle icon  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" fill="#F0D090"/><line x1="12" y1="2" x2="12" y2="4.5" stroke="#E8950A" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="19.5" x2="12" y2="22" stroke="#E8950A" stroke-width="2" stroke-linecap="round"/><line x1="2" y1="12" x2="4.5" y2="12" stroke="#E8950A" stroke-width="2" stroke-linecap="round"/><line x1="19.5" y1="12" x2="22" y2="12" stroke="#E8950A" stroke-width="2" stroke-linecap="round"/><line x1="5.3" y1="5.3" x2="7" y2="7" stroke="#E8950A" stroke-width="1.8" stroke-linecap="round"/><line x1="18.7" y1="5.3" x2="17" y2="7" stroke="#E8950A" stroke-width="1.8" stroke-linecap="round"/></svg>
```

---

### `habit_water`
**Description:** Water drop icon — hydration habit  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2C12 2 8 7 8 11C8 13.2 9.8 15 12 15C14.2 15 16 13.2 16 11C16 7 12 2 12 2Z" fill="#5B9BD5"/><path d="M12 15V21" stroke="#5B9BD5" stroke-width="2" stroke-linecap="round"/><path d="M9 18.5H15" stroke="#5B9BD5" stroke-width="2" stroke-linecap="round"/></svg>
```

---

### `habit_walk`
**Description:** Walking person icon — daily walk habit  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="4.5" r="2.2" fill="#888"/><path d="M12 7.5L10 14L8 21" stroke="#888" stroke-width="1.8" stroke-linecap="round"/><path d="M12 7.5L14 14L16 21" stroke="#888" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 12H14.5" stroke="#888" stroke-width="1.8" stroke-linecap="round"/><path d="M8 21L6.5 18.5" stroke="#888" stroke-width="1.8" stroke-linecap="round"/><path d="M16 21L17.5 18.5" stroke="#888" stroke-width="1.8" stroke-linecap="round"/></svg>
```

---

### `habit_sleep`
**Description:** Sleep face icon — sleep quality habit  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 12.5C21 17.2 16.97 21 12 21C7.03 21 3 17.2 3 12.5" stroke="#888" stroke-width="1.8" stroke-linecap="round"/><path d="M3 12C3 7.3 7.03 3.5 12 3.5C14 3.5 15.9 4.1 17.4 5.2" stroke="#888" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2.5 2.5"/><path d="M9.5 9.5C9.8 10.5 10.8 11.2 12 11.2C13.2 11.2 14.2 10.5 14.5 9.5" stroke="#888" stroke-width="1.5" stroke-linecap="round"/><path d="M9.5 14.5C10 15.5 10.9 16.2 12 16.2C13.1 16.2 14 15.5 14.5 14.5" stroke="#888" stroke-width="1.5" stroke-linecap="round"/></svg>
```

---

## PROGRESS SCREEN

### `arrow_up_delta`
**Description:** Upward arrow for positive score delta  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="#F0D090"/></svg>
```

---

### `badge_star_green`
**Description:** Achievement badge — first week (green star)  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="#2D6A4F"/></svg>
```

---

### `badge_heart_fire`
**Description:** Achievement badge — consistent (orange heart)  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M9 18C9 18 4 15 4 10C4 7.2 6 5 8.5 5C10.2 5 11.5 5.9 12 7C12.5 5.9 13.8 5 15.5 5C18 5 20 7.2 20 10C20 15 15 18 12 21C11 20 9 18 9 18Z" fill="#E8850A"/></svg>
```

---

### `badge_diamond_purple`
**Description:** Achievement badge — biohacker (purple diamond)  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 22L2 9L6 3H18L22 9L12 22Z" fill="#C8C4E8" stroke="#8B7FD4" stroke-width="1.2" stroke-linejoin="round"/><path d="M2 9H22M6 3L9 9L12 3L15 9L18 3" stroke="#8B7FD4" stroke-width="1" stroke-linejoin="round" fill="none"/></svg>
```

---

### `badge_chart_blue`
**Description:** Achievement badge — evolving (blue bars)  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="10" width="4" height="11" rx="1.5" fill="#5B9BD5"/><rect x="10" y="6" width="4" height="15" rx="1.5" fill="#5B9BD5"/><rect x="17" y="2" width="4" height="19" rx="1.5" fill="#5B9BD5"/></svg>
```

---

## PROFILE BADGES

### `badge_streak_fire`
**Description:** Streak badge — fire icon with gradient  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="18" height="22" viewBox="0 0 18 22" fill="none">
      <path d="M9 0C9 0 13 5 12.5 8.5C14.5 6.5 15 4 15 4C15 4 18 7.5 17 12C16.2 15.8 13 18.5 9 19C5 18.5 1.8 15.8 1 12C0 7.5 3 4 3 4C3 4 3.5 6.5 5.5 8.5C5 5 9 0 9 0Z" fill="url(#fg)"/>
      <path d="M9 8C9 8 11 10.5 10.8 13C11.8 12 12 10.5 12 10.5C12 10.5 14 12 13.5 14.5C13 16.5 11.2 17.5 9 17.5C6.8 17.5 5 16.5 4.5 14.5C4 12 6 10.5 6 10.5C6 10.5 6.2 12 7.2 13C7 10.5 9 8 9 8Z" fill="white" opacity=".45"/>
      <defs><linearGradient id="fg" x1="9" y1="0" x2="9" y2="19" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#F0D090"/><stop offset="100%" stop-color="#E8850A"/></linearGradient></defs>
     </svg>
```

---

### `badge_level_diamond`
**Description:** Level badge — purple diamond icon  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M12 22L2 9L6 3H18L22 9L12 22Z" fill="#C8C4E8" stroke="#8B7FD4" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M2 9H22M6 3L9 9L12 3L15 9L18 3" stroke="#8B7FD4" stroke-width="1" stroke-linejoin="round" fill="none"/>
      <path d="M9 9L12 22L15 9" stroke="rgba(255,255,255,.5)" stroke-width=".8" fill="none"/>
      <path d="M12 3L9 9H15L12 3Z" fill="rgba(255,255,255,.3)"/>
     </svg>
```

---

### `badge_points_star`
**Description:** Points badge — outlined star in green  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <polygon points="12,2 15.5,8.5 22.5,9.5 17.5,14.5 18.8,21.5 12,18 5.2,21.5 6.5,14.5 1.5,9.5 8.5,8.5" fill="none" stroke="#2D6A4F" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="12,6 14.2,10.5 19,11.2 15.5,14.5 16.3,19.3 12,17 7.7,19.3 8.5,14.5 5,11.2 9.8,10.5" fill="#EDF6F1"/>
     </svg>
```

---

## PROFILE MENU

### `menu_scanner`
**Description:** Supplement scanner — barcode scan icon, amber/gold color, lives in Profile menu  
**Active color:** `#E8850A` (amber gold) — this icon always stays gold, not green  
**Background:** `#FFF8E1` (light amber)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
 <path d="M4 8V5C4 4.4 4.4 4 5 4H8" stroke="#E8850A" stroke-width="1.8" stroke-linecap="round"/>
 <path d="M16 4H19C19.6 4 20 4.4 20 5V8" stroke="#E8850A" stroke-width="1.8" stroke-linecap="round"/>
 <path d="M20 16V19C20 19.6 19.6 20 19 20H16" stroke="#E8850A" stroke-width="1.8" stroke-linecap="round"/>
 <path d="M8 20H5C4.4 20 4 19.6 4 19V16" stroke="#E8850A" stroke-width="1.8" stroke-linecap="round"/>
 <line x1="7" y1="12" x2="17" y2="12" stroke="#E8850A" stroke-width="2" stroke-linecap="round"/>
</svg>
```

---

### `menu_protocol`
**Description:** Protocol document icon — green  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M10 3H5C4.4 3 4 3.4 4 4V20C4 20.6 4.4 21 5 21H19C19.6 21 20 20.6 20 20V10L14 3H10Z" fill="#B8D4C0" stroke="#2D6A4F" stroke-width="1.2"/><path d="M14 3V10H20" stroke="#2D6A4F" stroke-width="1.2" fill="none"/><line x1="8" y1="13" x2="16" y2="13" stroke="#2D6A4F" stroke-width="1.5" stroke-linecap="round"/><line x1="8" y1="16" x2="13" y2="16" stroke="#2D6A4F" stroke-width="1.5" stroke-linecap="round"/></svg>
```

---

### `menu_exams`
**Description:** Blood exams / lock icon — blue  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="4" y="10" width="16" height="11" rx="3" fill="#B8D4C0" stroke="#5B9BD5" stroke-width="1.2"/><path d="M8 10V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V10" stroke="#5B9BD5" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="15" r="2" fill="#5B9BD5"/></svg>
```

---

### `menu_reminders`
**Description:** Settings/gear icon  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="#888" stroke-width="1.5"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M4.9 4.9L6.3 6.3M17.7 17.7L19.1 19.1M19.1 4.9L17.7 6.3M6.3 17.7L4.9 19.1" stroke="#888" stroke-width="1.5" stroke-linecap="round"/></svg>
```

---

### `menu_notifications`
**Description:** Bell/notification icon  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M18 8C18 6.4 17.4 5 16.4 4C15.4 3 14 2.3 12.5 2C12.2 2 12 2.2 12 2.5V4.5C12 4.8 12.2 5 12.5 5.1C13.4 5.2 14.2 5.6 14.8 6.2C15.4 6.8 15.8 7.6 16 8.5C16 8.8 16.2 9 16.5 9H18.5C18.8 9 19 8.7 19 8.4C18.7 8.3 18.4 8.1 18 8Z" fill="#888"/><path d="M8 3C5.2 3 3 5.2 3 8C3 9.4 3.6 10.7 4.5 11.6L4 20C4 20.6 4.4 21 5 21H19C19.6 21 20 20.6 20 20L19.5 11.6C20.4 10.7 21 9.4 21 8C21 5.2 18.8 3 16 3H8Z" stroke="#888" stroke-width="1.4" fill="none"/></svg>
```

---

### `menu_profile_data`
**Description:** Person/user icon  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="#888" stroke-width="1.5"/><path d="M4 20C4 16.7 7.6 14 12 14C16.4 14 20 16.7 20 20" stroke="#888" stroke-width="1.5" stroke-linecap="round"/></svg>
```

---

### `menu_help`
**Description:** Info circle icon  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z" stroke="#888" stroke-width="1.5" fill="none"/><path d="M12 8V12M12 16H12.01" stroke="#888" stroke-width="2" stroke-linecap="round"/></svg>
```

---

### `menu_logout`
**Description:** Door/exit icon — red  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M9 21H5C4.4 21 4 20.6 4 20V4C4 3.4 4.4 3 5 3H19C19.6 3 20 3.4 20 4V20C20 20.6 19.6 21 19 21H15M9 21V15H15V21M9 21H15" stroke="#C0392B" stroke-width="1.5" stroke-linejoin="round" fill="none"/><line x1="9" y1="7" x2="15" y2="7" stroke="#C0392B" stroke-width="1.5" stroke-linecap="round"/><line x1="9" y1="11" x2="13" y2="11" stroke="#C0392B" stroke-width="1.5" stroke-linecap="round"/></svg>
```

---

## WELLNESS SCREEN — BIOHACKING

### `biohack_breathing`
**Description:** Clock circle icon — breathing exercise  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#8B7FD4" stroke-width="1.5" fill="none"/><path d="M12 8V12L15 14" stroke="#8B7FD4" stroke-width="1.5" stroke-linecap="round"/></svg>
```

---

### `biohack_sunlight`
**Description:** Sun with rays icon — morning light  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" fill="#F0D090"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M4.9 4.9L6.3 6.3M17.7 17.7L19.1 19.1M19.1 4.9L17.7 6.3M6.3 17.7L4.9 19.1" stroke="#E8950A" stroke-width="1.8" stroke-linecap="round"/></svg>
```

---

### `biohack_cold_shower`
**Description:** Globe/water icon — cold shower  
**Active color:** `#2D6A4F` (green) / **Inactive color:** `#888888` (gray)

```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3C8 3 4 7 4 12C4 15 6 18 9 20" stroke="#5B9BD5" stroke-width="1.5" stroke-linecap="round" fill="none"/><path d="M12 3C16 3 20 7 20 12C20 15 18 18 15 20" stroke="#5B9BD5" stroke-width="1.5" stroke-linecap="round" fill="none"/><path d="M9 20C10 20.7 11 21 12 21C13 21 14 20.7 15 20" stroke="#5B9BD5" stroke-width="1.5" stroke-linecap="round" fill="none"/><path d="M8 12C8 9.8 9.8 8 12 8C14.2 8 16 9.8 16 12" stroke="#5B9BD5" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
```

---

## ICON STATES

All bottom navigation icons switch between **active** and **inactive** states:

```javascript
// Active state: fill/stroke = #2D6A4F
// Inactive state: fill/stroke = #888888

const NavIcon = ({ active, svg }) => (
  <SvgXml
    xml={svg.replace(active ? '#888888' : '#2D6A4F', active ? '#2D6A4F' : '#888888')}
    width="24"
    height="24"
  />
);
```

---

*Supli AI — Icon Library v1.0*
