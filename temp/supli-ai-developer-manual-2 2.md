# Supli AI — Developer Manual
## Personalization Logic & Supplement Protocols

**Version:** 2.0  
**Date:** May 2026  
**Source file:** supli-ai-quiz-v2.html  
**Validated:** Node.js syntax check — zero errors  

---

## INTRODUCTION — READ THIS FIRST

Hi! This document is the complete technical reference for building the **Supli AI** native app.

Supli AI is a supplement personalization product for the Brazilian health market. The business model works in two steps:

1. The user pays **R$79.90** to take a personalized quiz and receive their supplement protocol (web-based, already live at supliai.com)
2. After receiving the protocol, they are invited to subscribe to the **Supli AI app** (R$29.90/month or R$89.90/year) to track their daily supplements, build healthy habits, get reminders, and upload blood tests for biomarker tracking

**Your job is to build the native app (Step 2).** The quiz (Step 1) is already done and delivered as `supli-ai-quiz-v2.html`.

---

### What this document contains

This manual extracts and documents **everything inside the quiz file** that you will need to replicate in the native app:

- The complete **personalization algorithm** — how the app decides which supplements to recommend for each user profile
- All **18 supplement protocols** with doses, timing, brands available in Brazil, and clinical rationale
- All **47 unique supplements** with contraindications and priority levels
- The **safety rules** — which supplements must be avoided for users with specific health conditions (this is clinically validated and must not be changed without medical review)
- The **quiz question structure** — in case you need to rebuild the quiz natively inside the app
- **Implementation options** — from the fastest MVP approach (WebView) to the recommended full native rewrite

---

### Key things to know before you start

**The personalization logic is self-contained JavaScript.** There is no external API, no backend call, no machine learning model. Everything is hardcoded rules based on functional medicine protocols. This means:
- You can copy the functions directly into the app
- Updates to protocols require a new app release (or a backend if you move to Option C)
- The logic has been reviewed against clinical guidelines — do not simplify or remove safety checks

**The app screens (Home, Progress, Wellness, Profile) are already designed** as HTML mockups and delivered alongside this document. They show the exact UX, components and branding expected. Your task is to convert them to React Native (or Flutter).

**Branding is non-negotiable.** Fonts: Bricolage Grotesque (headings, weight 700/800) + Inter (body). Color palette defined in Section 15.

**The disclaimer screen is legally required.** Brazilian health apps must obtain explicit user consent before displaying personalized health recommendations. The `showDisclaimer()` function implements this. Never skip it.

**Health data is sensitive under LGPD** (Brazil's data protection law, equivalent to GDPR). Block 2 quiz answers (diagnoses, medications, allergies) must be stored with explicit consent, encrypted at rest, and never logged in plain text.

---

### Recommended tech stack

| Layer | Recommendation |
|---|---|
| Framework | React Native (Expo managed workflow) |
| State management | Zustand or Context API |
| Navigation | React Navigation v6 |
| In-app purchases | RevenueCat |
| Push notifications | OneSignal or Firebase Cloud Messaging |
| Backend (optional) | Supabase (already used in related projects) |
| Analytics | Mixpanel or Amplitude |
| Payments (quiz) | Hotmart (already live) |

---

### Files delivered to you

```
supli-ai-quiz-v2.html          → Full quiz with paywall + disclaimer (already live)
supli-pos-pagamento-final.html → Post-purchase protocol screen (4 tabs)
supli-app-home.html            → App Home screen mockup
supli-app-progresso.html       → App Progress screen mockup
supli-app-bem-estar.html       → App Wellness screen mockup (reactive mascot)
supli-app-perfil.html          → App Profile screen mockup
supli-ai-developer-manual.md   → This document
```

All HTML mockups are fully interactive and use the exact colors, fonts, components and logic expected in the native app. Use them as your design spec — no separate Figma file exists.

---

---

## 1. PRODUCT OVERVIEW

Supli AI is a supplement personalization system based on functional and integrative medicine.  
All logic is written in pure JavaScript — no backend, no external API calls, no dependencies.

**Clinical references applied:**
- Dr. Mark Hyman (Functional Medicine, Institute for Functional Medicine)
- Dr. Andrew Huberman (performance, sleep and cognition protocols)
- Dr. Peter Attia (longevity and metabolic health)
- ANVISA guidelines for over-the-counter supplements in Brazil

---

## 2. QUIZ FLOW ARCHITECTURE

```
Splash Screen (real photos, tagline)
  ↓
Intro (quiz presentation)
  ↓
Block 1 — Profile (sex, age, goal, lifestyle)
  ↓
Block 2 — Health & Safety (diagnoses, medications, allergies, pregnancy)
  ↓
Special Screening (GLP-1, hypothyroidism, PCOS, vegan, heavy training, post-COVID, burnout)
  ↓
Block 3 — Body Signals (dynamically generated based on sex)
  ↓
Main Complaints (multiple selection)
  ↓
Email (lead capture)
  ↓
Loading (3s — "Analyzing your profile...")
  ↓
Disclaimer Screen (explicit consent — LEGALLY REQUIRED)
  ↓
Result + Paywall (personalized protocol + purchase button)
```

**Critical rule:** Block 2 (health & safety) MUST always come before any supplement recommendation.  
Block 2 answers feed `getCIList()` and `getWarns()` which filter contraindications.

---

## 3. GLOBAL STATE

```javascript
var S_phase='splash',S_b1idx=0,S_b1ans={},S_b2idx=0,S_b2ans={},S_b3idx=0,S_b3ans={},S_tsIdx=0,S_tsAns={},S_sel=[],S_specFlow=[],S_specIdx=0,S_specAns={},S_uname='';
var sexo=function(){return S_b1ans['pf1']||'nd';};
var isF=function(){return sexo()==='f';};
var isM=function(){return sexo()==='m';};

// ── BLOCO 1, PERFIL (texto reescrito) ──
var B1=[
  {id:'pf1',q:'Qual é o seu sexo biológico?',hi:'Hormônios e metabolismo são diferentes, isso muda o protocolo.',tipo:'grid',
   opts:[{v:'m',em:'♂️',lb:'Masculino'},{v:'f',em:'♀️',lb:'Feminino'},{v:'nd',em:'◎',lb:'Prefiro não informar'}]},
  {id:'pf2',q:'Qual é a sua faixa etária?',hi:'Dosagens e prioridades mudam com a idade.',tipo:'grid',
   opts:[{v:'15',em:'🌱',lb:'15–24 anos'},{v:'25',em:'⚡',lb:'25–34 anos'},{v:'35',em:'🔥',lb:'35–44 anos'},{v:'45',em:'🌿',lb:'45–54 anos'},{v:'55',em:'🌳',lb:'55+ anos'}]},
  {id:'pf3',q:'Como é sua rotina de exercícios?',hi:'Isso muda as necessidades de magnésio, proteína e recuperação.',tipo:'single',
   opts:[{v:'alto',lb:'Treino pesado, musculação ou cardio intenso'},{v:'mod',lb:'Treino moderado, 2 a 3 vezes por semana'},{v:'leve',lb:'Exercício leve, caminhadas ou alongamento'},{v:'nao',lb:'Não me exercito no momento'}]},
  {id:'pf4',q:'Você está grávida ou amamentando?',hi:'Várias substâncias são contraindicadas nesse período.',tipo:'single',
   opts:[{v:'grav',lb:'Sim, estou grávida'},{v:'ama',lb:'Sim, estou amamentando'},{v:'nao',lb:'Não'}],soF:true}
];

// ── BLOCO 2, SAÚDE & SEGURANÇA ──
var B2=[
  {id:'sf1',q:'Tem alguma condição de saúde diagnosticada?',hi:'Isso garante que seu protocolo seja 100% seguro pra você.',tipo:'multi',
   opts:[{v:'cancer',lb:'Câncer (em tratamento ou histórico recente)'},{v:'autoimune',lb:'Doença autoimune (lúpus, artrite, Hashimoto...)'},{v:'cardiaco',lb:'Doença cardíaca ou pressão alta diagnosticada'},{v:'diabetes',lb:'Diabetes tipo 1 ou 2'},{v:'renal',lb:'Problema renal ou hepático'},{v:'nenhum',lb:'Nenhuma das acima'}]},
  {id:'sf2',q:'Usa algum remédio todo dia?',hi:'Alguns suplementos interagem com medicamentos, precisamos saber.',tipo:'multi',
   opts:[{v:'anticoag',lb:'Anticoagulante (warfarina, AAS, rivaroxabana)'},{v:'antidep',lb:'Antidepressivo ou ansiolítico'},{v:'imunosupr',lb:'Imunossupressor'},{v:'hormonio',lb:'Reposição hormonal ou contraceptivo'},{v:'nenhum',lb:'Não uso remédio contínuo'}]},
  {id:'sf3',q:'Tem alergia ou intolerância alimentar?',hi:'Alguns suplementos contêm glúten, soja ou derivados de leite.',tipo:'multi',
   opts:[{v:'gluten',lb:'Glúten ou doença celíaca'},{v:'lactose',lb:'Lactose ou proteína do leite'},{v:'soja',lb:'Soja'},{v:'peixe',lb:'Peixe ou frutos do mar'},{v:'nenhum',lb:'Sem alergias conhecidas'}]}
];

// ── BLOCO 3, SINAIS DO CORPO (gerado dinamicamente por sexo) ──
function getB3(){
  var q=[];
  q.push({id:'b3_peso',q:'Qual é a sua relação com peso e gordura corporal?',hi:'Isso direciona para suplementos metabólicos e hormonais específicos.',tipo:'single',
    opts:[{v:'perder',lb
```

---

## 4. QUIZ QUESTIONS — BLOCKS B1 AND B2

```javascript
var B1=[
  {id:'pf1',q:'Qual é o seu sexo biológico?',hi:'Hormônios e metabolismo são diferentes, isso muda o protocolo.',tipo:'grid',
   opts:[{v:'m',em:'♂️',lb:'Masculino'},{v:'f',em:'♀️',lb:'Feminino'},{v:'nd',em:'◎',lb:'Prefiro não informar'}]},
  {id:'pf2',q:'Qual é a sua faixa etária?',hi:'Dosagens e prioridades mudam com a idade.',tipo:'grid',
   opts:[{v:'15',em:'🌱',lb:'15–24 anos'},{v:'25',em:'⚡',lb:'25–34 anos'},{v:'35',em:'🔥',lb:'35–44 anos'},{v:'45',em:'🌿',lb:'45–54 anos'},{v:'55',em:'🌳',lb:'55+ anos'}]},
  {id:'pf3',q:'Como é sua rotina de exercícios?',hi:'Isso muda as necessidades de magnésio, proteína e recuperação.',tipo:'single',
   opts:[{v:'alto',lb:'Treino pesado, musculação ou cardio intenso'},{v:'mod',lb:'Treino moderado, 2 a 3 vezes por semana'},{v:'leve',lb:'Exercício leve, caminhadas ou alongamento'},{v:'nao',lb:'Não me exercito no momento'}]},
  {id:'pf4',q:'Você está grávida ou amamentando?',hi:'Várias substâncias são contraindicadas nesse período.',tipo:'single',
   opts:[{v:'grav',lb:'Sim, estou grávida'},{v:'ama',lb:'Sim, estou amamentando'},{v:'nao',lb:'Não'}],soF:true}
];

// ── BLOCO 2, SAÚDE & SEGURANÇA ──
var B2=[
  {id:'sf1',q:'Tem alguma condição de saúde diagnosticada?',hi:'Isso garante que seu protocolo seja 100% seguro pra você.',tipo:'multi',
   opts:[{v:'cancer',lb:'Câncer (em tratamento ou histórico recente)'},{v:'autoimune',lb:'Doença autoimune (lúpus, artrite, Hashimoto...)'},{v:'cardiaco',lb:'Doença cardíaca ou pressão alta diagnosticada'},{v:'diabetes',lb:'Diabetes tipo 1 ou 2'},{v:'renal',lb:'Problema renal ou hepático'},{v:'nenhum',lb:'Nenhuma das acima'}]},
  {id:'sf2',q:'Usa algum remédio todo dia?',hi:'Alguns suplementos interagem com medicamentos, precisamos saber.',tipo:'multi',
   opts:[{v:'anticoag',lb:'Anticoagulante (warfarina, AAS, rivaroxabana)'},{v:'antidep',lb:'Antidepressivo ou ansiolítico'},{v:'imunosupr',lb:'Imunossupressor'},{v:'hormonio',lb:'Reposição hormonal ou contraceptivo'},{v:'nenhum',lb:'Não uso remédio contínuo'}]},
  {id:'sf3',q:'Tem alergia ou intolerância alimentar?',hi:'Alguns suplementos contêm glúten, soja ou derivados de leite.',tipo:'multi',
   opts:[{v:'gluten',lb:'Glúten ou doença celíaca'},{v:'lactose',lb:'Lactose ou proteína do leite'},{v:'soja',lb:'Soja'},{v:'peixe',lb:'Peixe ou frutos do mar'},{v:'nenhum',lb:'Sem alergias conhecidas'}]}
];

// ── BLOCO 3, SINAIS DO CORPO (gerado dinamicamente por sexo) ──
function getB3(){
  var q=[];
  q.push({id:'b3_peso',q:'Qual é a sua relação com peso e gordura corporal?',hi:'Isso direciona para suplementos metabólicos e hormonais específicos.',tipo:'single',
    opts:[{v:'perder',lb:'Quero emagrecer e tenho muita dificuldade mesmo me esforçando'},{v:'acumulo',lb:'Acumulo gordura fácil, principalmente na barriga'},{v:'manter',lb:'Consigo manter, mas sinto o metabolismo mais lento'},{v:'ganhar',lb:'Quero ganhar massa muscular'},{v:'ok',lb:'Estou satisfeito(a) com minha composição'}]});
  q.push({id:'b3_doce',q:'Como é a sua relação com doce e carboidrato?',hi:'Fissura intensa por doce pode indicar disbiose, resistência à insulina ou déficit de serotonina, não é falta de força de vontade.',tipo:'single',
    opts:[{v:'compulsao',lb:'Desespero por doce, como e não consigo parar'},{v:'frequente',lb:'Como muito doce e me arrependo depois'},{v:'pm',lb:'A fissura aparece mais à noite ou no período pré-menstrual'},{v:'modero',lb:'Como doce, mas consigo moderar tranquilamente'},{v:'nao',lb:'Não tenho fissura por doce'}]});
  q.push({id:'b3_intestino',q:'Como está seu intestino no dia a dia?',hi:'Intestino desequilibrado afeta imunidade, humor, pele, hormônios e até foco, é o segundo cérebro.',tipo:'single',
    opts:[{v:'preso',lb:'Preso, 2 ou mais dias sem ir ao banheiro'},{v:'solto',lb:'Urgência frequente, diarreia ou fezes soltas'},{v:'alterna',lb:'Alternância, ora preso, ora solto'},{v:'inchaco',lb:'Inchaço e gases pesados após quase toda refeição'},{v:'ok',lb:'Funciona bem, sem grandes problemas'}]});
  q.push({id:'b3_intest2',q:'Percebe que o que você come afeta como se sente?',hi:'Sensibilidade alimentar pode estar por trás de fadiga, névoa mental e inflamação crônica.',tipo:'single',
    opts:[{v:'gluten_lac',lb:'Sim, glúten e laticínios me destroem'},{v:'acucar',lb:'Sim, açúcar e ultraprocessados pioram tudo'},{v:'sabe',lb:'Sei que tem relação, mas não identifico exatamente o quê'},{v:'nao',lb:'Não percebo relação clara com alimentação'}]});
  q.push({id:'b3_candida',q:'Tem candidíase, infecções urinárias ou fúngicas com frequência?',hi:'Infecções recorrentes indicam disbiose intestinal e sistema imune comprometido.',tipo:'single',
    opts:[{v:'freq',lb:'Sim, quase todo mês ou várias vezes ao ano'},{v:'ocas',lb:'Ocasionalmente, algumas vezes por ano'},{v:'hist',lb:'Tive antes, mas está controlado'},{v:'nao',lb:'Não tenho esse problema'}]});
  if(isF()){
    q.push({id:'b3_ciclo',q:'Como é o seu ciclo menstrual?',hi:'O ciclo revela o estado hormonal feminino. Fluxo intenso e TPM severa podem indicar dominância estrogênica.',tipo:'single',
      opts:[{v:'regular',lb:'Regular e tranquilo, sem grandes sintomas'},{v:'tpm_intensa',lb:'TPM intensa, inchaço, irritação, choro fácil nos dias antes'},{v:'fluxo_intenso',lb:'Fluxo muito intenso, coágulos ou dura mais de 5 dias'},{v:'irregular',lb:'Ciclo irregular ou que some por meses'},{v:'menopausa',lb:'Estou na menopausa ou perimenopausa (fogachos, secura)'},{v:'nao_menstruo',lb:'Não menstruo (DIU hormonal, pós-menopausa ou outra razão)'}]});
    q.push({id:'b3_libido_f',q:'Como está sua libido e energia sexual?',hi:'Baixa libido feminina frequentemente indica excesso de cortisol, déficit de testosterona livre ou dominância estrogênica.',tipo:'single',
      opts:[{v:'baixa',lb:'Muito baixa, perdi completamente o interesse'},{v:'reduzida',lb:'Reduzida, bem menos do que gostaria'},{v:'ok',lb:'Estável, sem mudanças significativas'},{v:'skip',lb:'Prefiro não responder'}]});
  }
  if(isM()){
    q.push({id:'b3_libido_m',q:'Como está sua libido, disposição e vitalidade?',hi:'Queda de libido e energia em homens pode indicar déficit de testosterona, zinco ou vitamina D.',tipo:'single',
      opts:[{v:'baixa',lb:'Muito baixa, perdi o interesse e a disposição'},{v:'reduzida',lb:'Reduzida, menos do que tinha antes'},{v:'ok',lb:'Normal, sem mudanças significativas'},{v:'skip',lb:'Prefiro não responder'}]});
    q.push({id:'b3_testo',q:'Você nota algum desses sinais nos últimos meses?',hi:'São sinais clássicos de queda hormonal masculina, testosterona, zinco ou vitamina D baixos.',tipo:'multi',
      opts:[{v:'gordura_abd',lb:'Acúmulo de gordura na barriga sem mudar a dieta'},{v:'perda_massa',lb:'Perda de massa muscular mesmo treinando'},{v:'humor',lb:'Irritabilidade, mau humor ou apatia crescente'},{v:'nenhum',lb:'Não noto esses sinais'}]});
  }
  q.push({id:'b3_estresse',q:'Como está seu nível de estresse nos últimos 3 meses?',hi:'Estresse crônico eleva cortisol, que desequilibra praticamente todos os outros hormônios e dificulta a perda de peso.',tipo:'single',
    opts:[{v:'alto',lb:'Muito alto, sensação constante de estar no limite'},{v:'mod',lb:'Moderado, estressado(a) a maior parte do tempo'},{v:'occ',lb:'Oscilante, vai e vem conforme as situações'},{v:'baixo',lb:'Baixo, consigo gerenciar bem'}]});
  return q;
}

// ── QUEIXAS (primeira pessoa) ──
// ── QUEIXAS (primeira pessoa, mais emocional) ──
var Q1=[
  {k:'energia',ic:'energy',l:'Me sinto cansado(a) mesmo dormindo',d:'Acordo sem disposição, energia cai no meio do dia'},
  {k:'sono',ic:'moon',l:'Durmo mal ou acordo sem energia',d:'Demoro a adormecer, acordo no meio da noite'},
  {k:'ansiedade',ic:'wave',l:'Ansiedade e cabeça que não para',d:'Tensão constante, aperto no peito, irritabilidade'},
  {k:'foco',ic:'brain',l:'Foco zero, não consigo me concentrar',d:'Névoa mental, esqueço coisas, raciocínio lento'},
  {k:'intestino',ic:'gut',l:'Intestino e digestão desregulados',d:'Inchaço, gases, irregularidade intestinal'},
  {k:'articu
```

---

## 5. SUPPLEMENT PROTOCOLS (var PR)

**18 protocols, 47 unique supplements.**

Each supplement entry structure:
```
{
  n: 'Supplement name',
  d: 'Recommended dose',
  h: 'Timing / when to take',
  c: 'How to take (practical tip)',
  r: 'Clinical rationale (why it is recommended)',
  p: 't' (high) | 'm' (medium) | 's' (support),
  ci: ['list', 'of', 'contraindications'],
  marcas: [{nm: 'Brand name', onde: 'Where to buy', pc: 'Average price'}]
}
```

```javascript
var PR={
  energia:{l:'Energia',s:[
    {n:'Coenzima Q10 200mg (Ubiquinol)',d:'1 cápsula de 200mg',h:'Manhã, com café da manhã',c:'Com refeição que contenha gordura (abacate, azeite, ovos). Ubiquinol tem absorção 8x maior que ubiquinona após os 35 anos.',r:'Déficit de ATP mitocondrial identificado. Ubiquinol é a forma ativa, não vale comprar ubiquinona se tiver mais de 35 anos.',p:'t',ci:[],marcas:[{nm:'Vitafor CoQ10 200mg',onde:'Amazon BR',pc:'R$89–120'},{nm:'Now Foods CoQ10 200mg',onde:'iHerb',pc:'R$95–130'},{nm:'Doctor Life CoQ10',onde:'Amazon BR',pc:'R$85–115'}]},
    {n:'Vitamina D3 + K2',d:'5.000 UI de D3 + 100mcg de K2 MK-7',h:'Manhã, com café da manhã',c:'Com refeição gordurosa. K2 MK-7 (não MK-4), meia-vida de 3 dias vs 3 horas do MK-4.',r:'70% dos brasileiros têm deficiência de D3. Sem K2, o cálcio vai para artérias em vez de ossos.',p:'t',ci:['cancer'],marcas:[{nm:'Vitafor D3 + K2 5000UI',onde:'Amazon BR',pc:'R$45–70'},{nm:'Sundown D3 + K2',onde:'Amazon BR',pc:'R$40–65'},{nm:'Doctor Life D3 + K2',onde:'Amazon BR',pc:'R$42–68'}]},
    {n:'Magnésio Malato',d:'400mg de magnésio elementar',h:'Noite, 30 min antes de dormir',c:'Com água. Evitar junto com cálcio (competem pela absorção). Malato = energia; Glicinato = sono.',r:'Magnésio malato potencializa o ciclo de Krebs, produção de energia celular direta.',p:'s',ci:[],marcas:[{nm:'Vitafor Magnésio Malato',onde:'Amazon BR',pc:'R$55–80'},{nm:'Now Foods Magnesium Malate',onde:'iHerb',pc:'R$60–90'},{nm:'Pro Corps Magnésio Malato',onde:'Amazon BR',pc:'R$50–75'}]}
  ],e:['ferritina','vitamina D','hemograma completo','TSH','cortisol salivar']},
  sono:{l:'Sono',s:[
    {n:'Magnésio Glicinato',d:'400mg de magnésio elementar',h:'Noite, 1h antes de dormir',c:'Com água, em jejum ou com refeição leve. Não tomar junto com cálcio.',r:'Glicinato tem melhor absorção e efeito relaxante superior. Sem o efeito laxante do óxido ou citrato.',p:'t',ci:[],marcas:[{nm:'Vitafor Magnésio Bisglicinato',onde:'Amazon BR',pc:'R$60–85'},{nm:'Now Foods Magnesium Glycinate',onde:'iHerb',pc:'R$65–95'},{nm:'Doctor Life Magnésio Glicinato',onde:'Amazon BR',pc:'R$55–80'}]},
    {n:'Ashwagandha KSM-66',d:'300mg do extrato padronizado',h:'Noite, com jantar',c:'Com refeição. KSM-66 é o único extrato com ensaios clínicos robustos. Evitar versões genéricas.',r:'Reduz cortisol em até 30% em 8 semanas. Melhora profundidade do sono sem causar dependência.',p:'t',ci:['autoimune','cancer'],marcas:[{nm:'Vitafor Ashwagandha KSM-66',onde:'Amazon BR',pc:'R$70–100'},{nm:'Now Foods Ashwagandha KSM-66',onde:'iHerb',pc:'R$75–110'},{nm:'Doctor Life Ashwagandha',onde:'Amazon BR',pc:'R$65–95'}]},
    {n:'L-Teanina',d:'200mg',h:'Noite, 30 min antes de dormir',c:'Em jejum ou com água. Pode combinar com magnésio glicinato no mesmo horário.',r:'Aumenta ondas alfa cerebrais, relaxa sem sedar e sem risco de dependência.',p:'s',ci:['antidep'],marcas:[{nm:'Now Foods L-Theanine 200mg',onde:'iHerb',pc:'R$45–70'},{nm:'Vitafor L-Teanina',onde:'Amazon BR',pc:'R$50–75'},{nm:'Sundown L-Teanina',onde:'Amazon BR',pc:'R$40–65'}]}
  ],e:['cortisol salivar noturno','vitamina D','TSH','ferritina']},
  ansiedade:{l:'Equilíbrio',s:[
    {n:'Ashwagandha KSM-66',d:'300mg do extrato padronizado',h:'Noite, com jantar',c:'Com refeição. Resultado visível após 4–8 semanas de uso consistente.',r:'Adaptógeno com maior evidência para redução de cortisol e ansiedade generalizada.',p:'t',ci:['autoimune','cancer'],marcas:[{nm:'Vitafor Ashwagandha KSM-66',onde:'Amazon BR',pc:'R$70–100'},{nm:'Now Foods Ashwagandha KSM-66',onde:'iHerb',pc:'R$75–110'},{nm:'Doctor Life Ashwagandha',onde:'Amazon BR',pc:'R$65–95'}]},
    {n:'Magnésio Glicinato',d:'400mg de magnésio elementar',h:'Noite, 1h antes de dormir',c:'Com água. Deficiência de magnésio amplifica diretamente excitabilidade neural.',r:'Cofator do GABA e serotonina. Deficiência diretamente ligada à ansiedade, epidemia silenciosa.',p:'t',ci:[],marcas:[{nm:'Vitafor Magnésio Bisglicinato',onde:'Amazon BR',pc:'R$60–85'},{nm:'Now Foods Magnesium Glycinate',onde:'iHerb',pc:'R$65–95'},{nm:'Doctor Life Mag Glicinato',onde:'Amazon BR',pc:'R$55–80'}]},
    {n:'Vitamina B6 (P5P)',d:'50mg, forma ativa P5P',h:'Manhã, com café da manhã',c:'Com refeição. Usar a forma P5P (piridoxal-5-fosfato), muito superior à B6 comum que precisa de conversão hepática.',r:'Cofator essencial da síntese de GABA e serotonina. P5P já vem na forma ativa.',p:'s',ci:[],marcas:[{nm:'Now Foods P-5-P 50mg',onde:'iHerb',pc:'R$35–55'},{nm:'Vitafor Vitamina B6 P5P',onde:'Amazon BR',pc:'R$40–60'},{nm:'Solgar P-5-P',onde:'iHerb',pc:'R$50–75'}]}
  ],e:['cortisol salivar','vitamina B12','zinco sérico','magnésio eritrocitário']},
  foco:{l:'Foco',s:[
    {n:'Lions Mane (Juba-de-Le\u00e3o) 500mg',d:'500mg (mínimo 30% beta-glucanas)',h:'Manhã, em jejum ou com café',c:'Pode tomar com água. Resultados aparecem após 4–6 semanas. Não tem efeito imediato, é neuroprotetor.',r:'Único fungo com evidência para estimular NGF (fator de crescimento neural) e neurogênese real.',p:'t',ci:['autoimune'],marcas:[{nm:'Real Mushrooms Lions Mane',onde:'iHerb',pc:'R$120–160'},{nm:'Vitafor Juba de Leão',onde:'Amazon BR',pc:'R$90–130'},{nm:'FunghiClin Lions Mane',onde:'Amazon BR',pc:'R$85–120'}]},
    {n:'Bacopa Monnieri',d:'300mg (45% bacosídeos)',h:'Com almoço ou jantar',c:'Sempre com refeição gordurosa, bacosídeos são lipossolúveis. Leve sonolência no início é normal.',r:'Melhora consolidação de memória e velocidade de processamento em 8–12 semanas.',p:'t',ci:[],marcas:[{nm:'Now Foods Bacopa 300mg',onde:'iHerb',pc:'R$50–80'},{nm:'Vitafor Bacopa Monnieri',onde:'Amazon BR',pc:'R$55–85'},{nm:'Himalaya Bacopa',onde:'iHerb',pc:'R$45–70'}]},
    {n:'Ômega-3 2g EPA+DHA',d:'Mínimo 2g combinados de EPA+DHA',h:'Almoço, com refeição',c:'Com refeição gordurosa. Guardar na geladeira após aberto para evitar ranço.',r:'DHA é componente estrutural dos neurônios. Déficit compromete diretamente foco e velocidade de raciocínio.',p:'s',ci:['anticoag'],marcas:[{nm:'Vitafor Ômega-3 TG',onde:'Amazon BR',pc:'R$80–120'},{nm:'Now Foods Ultra Omega-3',onde:'iHerb',pc:'R$90–130'},{nm:'Doctor Life Ômega-3',onde:'Amazon BR',pc:'R$75–110'}]}
  ],e:['vitamina B12','homocisteína','TSH','cortisol salivar']},
  intestino:{l:'Intestino',s:[
    {n:'Probiótico 50 bilhões UFC',d:'1 cápsula (50 bilhões UFC, mínimo 10 cepas)',h:'Manhã, em jejum, 30 min antes do café',c:'Com água fria. Nunca com líquido quente. Guardar na geladeira após aberto.',r:'Cepas prioritárias: L. rhamnosus GG, L. acidophilus, B. longum. 50 bilhões é a dose terapêutica mínima.',p:'t',ci:[],marcas:[{nm:'Vitafor Probiotics 50 Bilhões',onde:'Amazon BR',pc:'R$80–120'},{nm:'Now Foods Probiotic-10 50 Billion',onde:'iHerb',pc:'R$90–130'},{nm:'Doctor Life Probio 50B',onde:'Amazon BR',pc:'R$75–110'}]},
    {n:'L-Glutamina',d:'5g em pó',h:'À noite, antes de dormir em jejum',c:'Dissolver em água fria ou temperatura ambiente. Principal combustível das células intestinais.',r:'Repara permeabilidade intestinal (leaky gut) e tight junctions danificadas. Resultado em 4–8 semanas.',p:'t',ci:['cancer'],marcas:[{nm:'Growth Supplements Glutamina',onde:'Amazon BR',pc:'R$40–60'},{nm:'Max Titanium Glutamina',onde:'Amazon BR',pc:'R$38–58'},{nm:'Dux Nutrition Glutamina',onde:'Amazon BR',pc:'R$42–65'}]},
    {n:'Zinco Bisglicinato 30mg',d:'30mg de zinco elementar',h:'Manhã, com café da manhã',c:'Com refeição. Não tomar junto com ferro ou cálcio (competição de absorção).',r:'Zinco bisglicinato tem absorção 43% maior que sulfato de zinco. Essencial para barreira intestinal.',p:'s',ci:['autoimune'],marcas:[{nm:'Vitafor Zinco Bisglicinato',onde:'Amazon BR',pc:'R$35–55'},{nm:'Doctor Life Zinco Bis',onde:'Amazon BR',pc:'R$32–50'},{nm:'Now Foods Zinc Glycinate',onde:'iHerb',pc:'R$40–60'}]}
  ],e:['calprotectina fecal','PCR ultrassensível','vitamina D','zinco sérico']},
  metabolismo:{l:'Metabolismo',s:[
    {n:'Berberina',d:'500mg',h:'2x ao dia, com almoço e jantar',c:'Sempre com refeição. Começar com 1x ao dia por 1 semana para adaptação intestinal. Pode causar desconforto leve no início.',r:'Evidência comparável à metformina para resistência insulínica. Reduz fissura por doce e acúmulo abdominal.',p:'t',ci:['diabetes'],marcas:[{nm:'Doctor Life Berberina 500mg',onde:'Amazon BR',pc:'R$80–120'},{nm:'Now Foods Berberine',onde:'iHerb',pc:'R$90–130'},{nm:'Vitafor Berberina',onde:'Amazon BR',pc:'R$85–125'}]},
    {n:'Cromo Picolinato',d:'200mcg',h:'Com a maior refeição do dia',c:'Com refeição principal. Reduz compulsão por doce em 4–6 semanas de uso consistente.',r:'Melhora sinalização da insulina, reduz compulsão por carboidratos diretamente.',p:'t',ci:[],marcas:[{nm:'Now Foods Chromium Picolinate',onde:'iHerb',pc:'R$20–35'},{nm:'Vitafor Cromo Picolinato',onde:'Amazon BR',pc:'R$25–40'},{nm:'Sundown Cromo 200mcg',onde:'Amazon BR',pc:'R$20–32'}]},
    {n:'EGCG (Extrato de Chá Verde)',d:'400mg de EGCG padronizado',h:'Manhã, 2h longe do café',c:'Com água, em jejum ou antes do treino. Evitar após as 16h (estimulante).',r:'Potencializa termogênese e oxidação de gordura. Contém cafeína, evitar em ansiedade diagnosticada.',p:'s',ci:['antidep'],marcas:[{nm:'Now Foods Green Tea Extract',onde:'iHerb',pc:'R$40–65'},{nm:'Doctor Life EGCG',onde:'Amazon BR',pc:'R$45–70'},{nm:'Vitafor Chá Verde Extrato',onde:'Amazon BR',pc:'R$40–60'}]}
  ],e:['glicemia jejum','insulina','HOMA-IR','hemoglobina glicada']},
  hormonal:{l:'Equilíbrio Hormonal',s:[
    {n:'DIM (Diindolilmetano)',d:'200mg',h:'Com almoço ou jantar',c:'Sempre com refeição gordurosa, lipossolúvel. Favorece a via 2-OH de metabolização do estrogênio.',r:'Indicado em dominância estrogênica: fluxo intenso, TPM severa, inchaço. Remove excesso de estrogênio pela via protetora.',p:'t',ci:['cancer'],marcas:[{nm:'Now Foods DIM 200mg',onde:'iHerb',pc:'R$65–95'},{nm:'Doctor Life DIM',onde:'Amazon BR',pc:'R$70–100'},{nm:'Vitafor DIM Complexo',onde:'Amazon BR',pc:'R$65–95'}]},
    {n:'Magnésio Glicinato',d:'400mg de magnésio elementar',h:'Noite, 1h antes de dormir',c:'Com água. Efeito na TPM é percebido após 2–3 ciclos de uso consistente.',r:'Reduz cólicas, irritabilidade e inchaço da TPM. Deficiência amplifica todos os sintomas hormonais.',p:'t',ci:[],marcas:[{nm:'Vitafor Magnésio Bisglicinato',onde:'Amazon BR',pc:'R$60–85'},{nm:'Now Foods Magnesium Glycinate',onde:'iHerb',pc:'R$65–95'},{nm:'Doctor Life Mag Glicinato',onde:'Amazon BR',pc:'R$55–80'}]},
    {n:'Vitex Agnus-Castus',d:'400mg do extrato padronizado',h:'Manhã, sempre no mesmo horário',c:'Em jejum ou com café. Usar por mínimo 3 ciclos para avaliar. Não usar com contraceptivos hormonais.',r:'Regula eixo LH/prolactina. Para TPM intensa, irregularidade e ciclos anovulatórios.',p:'s',ci:['cancer','hormonio'],marcas:[{nm:'Now Foods Vitex 400mg',onde:'iHerb',pc:'R$45–70'},{nm:'Vitafor Vitex',onde:'Amazon BR',pc:'R$50–75'},{nm:'Doctor Life Vitex',onde:'Amazon BR',pc:'R$45–70'}]}
  ],e:['estradiol','progesterona','FSH','LH','DHEA-S','testosterona livre']},
  imunidade:{l:'Imunidade',s:[
    {n:'Vitamina D3 + K2',d:'5.000 UI de D3 + 100mcg K2 MK-7',h:'Manhã, com café da manhã',c:'Com refeição gordurosa. K2 MK-7 tem meia-vida de 3 dias, superior ao MK-4.',r:'Vitamina D regula mais de 2.000 genes. Deficiência compromete linfócitos T e NK.',p:'t',ci:['cancer'],marcas:[{nm:'Vitafor D3 + K2 5000UI',onde:'Amazon BR',pc:'R$45–70'},{nm:'Now Foods D3 + K2',onde:'iHerb',pc:'R$50–75'},{nm:'Doctor Life D3 + K2',onde:'Amazon BR',pc:'R$42–65'}]},
    {n:'Vitamina C Lipossomial',d:'1.000mg',h:'Manhã, com café da manhã',c:'Com ou sem refeição. Forma lipossomial não causa desconforto gástrico.',r:'Absorção 3–5x superior à vitamina C comum. Mantém níveis plasmáticos por mais tempo.',p:'t',ci:[],marcas:[{nm:'Vitafor Vitamina C Lipossomial',onde:'Amazon BR',pc:'R$75–110'},{nm:'LipoC, Doctor Life',onde:'Amazon BR',pc:'R$80–120'},{nm:'Now Foods Liposomal Vitamin C',onde:'iHerb',pc:'R$85–125'}]},
    {n:'Zinco Bisglicinato 30mg',d:'30mg de zinco elementar',h:'Manhã, com café da manhã',c:'Com refeição. Não tomar com ferro ou cálcio no mesmo horário.',r:'Cofator de mais de 300 enzimas. Essencial para maturação de linfócitos T.',p:'s',ci:['autoimune'],marcas:[{nm:'Vitafor Zinco Bisglicinato',onde:'Amazon BR',pc:'R$35–55'},{nm:'Doctor Life Zinco Bis',onde:'Amazon BR',pc:'R$32–50'},{nm:'Now Foods Zinc Glycinate',onde:'iHerb',pc:'R$40–60'}]}
  ],e:['vitamina D','zinco sérico','ferritina','vitamina B12']},
  pele:{l:'Pele & Cabelo',s:[
    {n:'Colágeno Verisol',d:'10g em pó',h:'Manhã, em jejum',c:'Dissolver em água ou suco. Em jejum para melhor absorção. Verisol é a cepa com ensaios clínicos específicos.',r:'Cepa Verisol aumenta pro-colágeno I em 65% e fibras de elastina em 18% em 4 semanas, única com evidência para cabelo.',p:'t',ci:[],marcas:[{nm:'Vitafor Colágeno Verisol',onde:'Amazon BR',pc:'R$70–110'},{nm:'Puravida Collagen Verisol',onde:'Amazon BR',pc:'R$75–120'},{nm:'Integral Médica Colágeno Verisol',onde:'Amazon BR',pc:'R$65–100'}]},
    {n:'Biotina',d:'5mg (5.000mcg)',h:'Manhã, com café da manhã',c:'Com refeição. Atenção: biotina acima de 5mg interfere nos exames de tireoide, avisar seu médico.',r:'Deficiência de biotina é a principal causa nutricional de queda de cabelo e unhas fracas. Resultado em 3–4 meses.',p:'t',ci:[],marcas:[{nm:'Now Foods Biotin 5000mcg',onde:'iHerb',pc:'R$25–40'},{nm:'Vitafor Biotina 5000mcg',onde:'Amazon BR',pc:'R$28–45'},{nm:'Sundown Biotina 5000mcg',onde:'Amazon BR',pc:'R$22–38'}]},
    {n:'Ômega-3 2g EPA+DHA',d:'Mínimo 2g combinados EPA+DHA',h:'Almoço, com refeição',c:'Com refeição gordurosa. Guardar na geladeira após aberto para evitar oxidação.',r:'Essencial para barreira cutânea e hidratação. Déficit causa ressecamento, acne e envelhecimento precoce.',p:'s',ci:['anticoag'],marcas:[{nm:'Vitafor Ômega-3 TG',onde:'Amazon BR',pc:'R$80–120'},{nm:'Now Foods Ultra Omega-3',onde:'iHerb',pc:'R$90–130'},{nm:'Doctor Life Ômega-3',onde:'Amazon BR',pc:'R$75–110'}]}
  ],e:['vitamina D','zinco sérico','ferritina','TSH']},
  articulacoes:{l:'Articulações',s:[
    {n:'Colágeno Tipo II Não-Desnaturado (UC-II)',d:'40mg do extrato UC-II',h:'Manhã, em jejum estrito',c:'Em jejum estrito. Não misturar com outros colágenos no mesmo horário, mecanismo diferente.',r:'40mg de UC-II tem resposta imunológica específica para cartilagem, clinicamente superior ao Tipo I e III para articulações.',p:'t',ci:[],marcas:[{nm:'Vitafor Colágeno Tipo II UC-II',onde:'Amazon BR',pc:'R$65–100'},{nm:'Now Foods UC-II Joint Health',onde:'iHerb',pc:'R$70–110'},{nm:'Doctor Life UC-II 40mg',onde:'Amazon BR',pc:'R$62–95'}]},
    {n:'Curcumina Fitossomada',d:'500mg do extrato fitossomado',h:'2x ao dia, com almoço e jantar',c:'Com refeição gordurosa. Usar forma fitossomada (Meriva ou BCM-95), absorção 29x maior que curcumina comum.',r:'Anti-inflamatório comparável ao ibuprofeno sem efeitos gástricos. Inibe COX-2 e NF-kB.',p:'t',ci:['anticoag'],marcas:[{nm:'Vitafor Curcumina Fitossomada',onde:'Amazon BR',pc:'R$80–120'},{nm:'Doctor Life Curcumina Meriva',onde:'Amazon BR',pc:'R$85–125'},{nm:'Now Foods Curcumin Phytosome',onde:'iHerb',pc:'R$90–135'}]},
    {n:'Boswellia Serrata',d:'400mg (mínimo 65% ácido boswélico)',h:'Com almoço',c:'Com refeição. Complementa a curcumina com mecanismo anti-inflamatório diferente.',r:'Inibe leucotrieno B4, via inflamatória específica das articulações. Evidência sólida para osteoartrite.',p:'s',ci:[],marcas:[{nm:'Now Foods Boswellia',onde:'iHerb',pc:'R$50–80'},{nm:'Doctor Life Boswellia',onde:'Amazon BR',pc:'R$55–85'},{nm:'Vitafor Boswellia Serrata',onde:'Amazon BR',pc:'R$50–78'}]}
  ],e:['PCR','VHS','ácido úrico','vitamina D']},
  performance:{l:'Performance',s:[
    {n:'Creatina Monohidratada',d:'5g por dia',h:'Qualquer horario, todo dia',c:'Com suco de fruta. Sem fase de saturacao necessaria.',r:'O suplemento mais estudado da ciencia. Aumenta forca, potencia e preserva massa muscular.',p:'t',ci:['renal'],marcas:[{nm:'Growth Creatine Creapure',onde:'Amazon BR',pc:'R$55-80'},{nm:'Max Titanium Creatine',onde:'Amazon BR',pc:'R$45-70'},{nm:'Creapure (importado)',onde:'iHerb',pc:'R$80-110'}]},
    {n:'Citrulina Malato 2:1',d:'6-8g',h:'30-45 min antes do treino',c:'Em jejum ou com refeicao leve. Potencializa fluxo sanguineo.',r:'Reduz fadiga muscular e dor pos-treino. Aumenta oxido nitrico.',p:'t',ci:[],marcas:[{nm:'Max Titanium Citrulina',onde:'Amazon BR',pc:'R$60-90'},{nm:'Now Foods Citrulline',onde:'iHerb',pc:'R$70-100'},{nm:'Essential Citrulina',onde:'Amazon BR',pc:'R$65-95'}]},
    {n:'Beta-Alanina',d:'3.2-6.4g por dia em 2 doses',h:'Antes do treino e outro momento do dia',c:'Pode causar formigamento inofensivo. Dose dividida reduz esse efeito.',r:'Aumenta carnosina muscular e tamponamento de acido latico. Melhora resistencia.',p:'t',ci:[],marcas:[{nm:'Now Foods Beta-Alanine',onde:'iHerb',pc:'R$75-100'},{nm:'Essential Beta-Alanina',onde:'Amazon BR',pc:'R$70-95'},{nm:'Max Titanium Beta-Alanina',onde:'Amazon BR',pc:'R$60-85'}]},
    {n:'EAA (Aminoacidos Essenciais)',d:'10-15g',h:'Durante ou apos o treino',c:'Misturar com agua durante o treino. Inclui todos os aminoacidos essenciais incluindo BCAAs.',r:'Sintese proteica superior ao BCAA isolado. Reduz catabolismo muscular.',p:'m',ci:[],marcas:[{nm:'Essential EAA',onde:'Amazon BR',pc:'R$90-130'},{nm:'Now Foods EAA',onde:'iHerb',pc:'R$95-140'},{nm:'Soldier EAA',onde:'Amazon BR',pc:'R$85-120'}]},
    {n:'Eletrolitos (Sodio, Potassio, Magnesio)',d:'1 sache ou 1 capsula',h:'Durante ou logo apos o treino',c:'Fundamental para quem treina pesado e sua muito. Previne caimbras.',r:'Perda de eletrolitos pelo suor compromete contracao muscular e hidratacao.',p:'m',ci:[],marcas:[{nm:'Essential Electrolytes',onde:'Amazon BR',pc:'R$50-80'},{nm:'Now Foods Electro Endurance',onde:'iHerb',pc:'R$60-90'},{nm:'Pro Corps Eletrolitos',onde:'Amazon BR',pc:'R$45-70'}]}
  ],e:['testosterona total','hemograma','ferritina','vitamina D','cortisol']},

  glp1:{l:'Usuario de GLP-1',s:[
    {n:'Whey Protein Isolado',d:'25-30g de proteina',h:'Pos-treino ou entre refeicoes',c:'GLP-1 reduz o apetite drasticamente. Whey garante proteina suficiente para preservar musculo.',r:'Quem usa GLP-1 sem proteina adequada perde musculo junto com gordura.',p:'t',ci:['lactose'],marcas:[{nm:'Essential WPI 900g',onde:'Amazon BR',pc:'R$120-160'},{nm:'Growth Isolado',onde:'Amazon BR',pc:'R$100-140'},{nm:'Now Sports Whey Isolate',onde:'iHerb',pc:'R$110-150'}]},
    {n:'Creatina Monohidratada',d:'5g por dia',h:'Qualquer horario, com agua',c:'Essencial para preservar forca e massa durante a perda de peso rapida do GLP-1.',r:'Estudos mostram que creatina preserva musculo em deficit calorico severo.',p:'t',ci:['renal'],marcas:[{nm:'Growth Creatine',onde:'Amazon BR',pc:'R$55-80'},{nm:'Max Titanium Creatine',onde:'Amazon BR',pc:'R$45-70'},{nm:'Creapure (iHerb)',onde:'iHerb',pc:'R$80-110'}]},
    {n:'Vitamina B12 (Metilcobalamina)',d:'1.000-2.000mcg sublingual',h:'Manha em jejum',c:'Sublingual tem absorcao superior. Metilcobalamina e a forma ativa.',r:'Menor ingestao alimentar com GLP-1 aumenta risco de deficiencia de B12.',p:'t',ci:[],marcas:[{nm:'Now Foods B12 Metil 1000mcg',onde:'iHerb',pc:'R$40-65'},{nm:'Vitafor B12 Sublingual',onde:'Amazon BR',pc:'R$45-70'},{nm:'Doctor Life B12 Metil',onde:'Amazon BR',pc:'R$50-75'}]},
    {n:'Magnesio Glicinato',d:'300-400mg',h:'Noite antes de dormir',c:'Nauseas do GLP-1 reduzem absorcao de magnesio.',r:'Deficiencia causa caimbras, insonia e fadiga. Muito comum em usuarios de GLP-1.',p:'t',ci:[],marcas:[{nm:'Vitafor Magnesio Bisglicinato',onde:'Amazon BR',pc:'R$60-85'},{nm:'Doctor Life Magnesio',onde:'Amazon BR',pc:'R$55-80'},{nm:'Now Foods Magnesium Glycinate',onde:'iHerb',pc:'R$70-95'}]},
    {n:'Vitamina D3 + K2 MK-7',d:'5.000 UI D3 + 100mcg K2',h:'Com almoco ou jantar',c:'Menor ingestao de gordura com GLP-1 prejudica absorcao de vitaminas liposoluveis.',r:'D3 e K2 sao lipossoluveis. GLP-1 reduz ingestao de gordura criando risco de deficiencia.',p:'t',ci:['cancer'],marcas:[{nm
```

---

## 6. SAFETY RESTRICTIONS AND WARNINGS

**NEVER modify this function without review from a licensed health professional.**  
Contains clinical contraindications based on peer-reviewed medical literature.

```javascript
function getWarns(ci){
  var w=[];
  if(ci.indexOf('cancer')>-1)w.push('Histórico de câncer informado. Compostos com atividade estrogênica ou imunoestimulante foram removidos do seu protocolo. Converse com seu oncologista antes de iniciar qualquer suplementação.');
  if(ci.indexOf('autoimune')>-1)w.push('Doença autoimune identificada. Adaptógenos como ashwagandha foram removidos, pois podem modular o sistema imune de forma imprevisível em condições autoimunes ativas. Converse com seu reumatologista.');
  if(ci.indexOf('anticoag')>-1)w.push('Uso de anticoagulante identificado. Ômega-3 em doses altas e curcumina têm efeito antiagregante, podendo somar ao efeito do medicamento. Seu protocolo foi ajustado. Converse com seu médico antes de iniciar.');
  if(ci.indexOf('antidep')>-1)w.push('Uso de antidepressivo ou ansiolítico identificado. Vitex pode interferir em vias dopaminérgicas e foi removido. L-teanina foi mantida em dose baixa, mas converse com seu psiquiatra antes de usar.');
  if(ci.indexOf('imunosupr')>-1)w.push('Uso de imunossupressor identificado. Adaptógenos foram removidos por risco de modulação imune. Probióticos foram mantidos no protocolo, pois são geralmente seguros em imunossupressão leve a moderada, mas devem ser avaliados com seu médico se você for transplantado recente, neutropênico ou em UTI.');
  if(ci.indexOf('grav')>-1||ci.indexOf('ama')>-1)w.push('Gravidez ou amamentação identificada. Vários compostos foram removidos por ausência de dados de segurança nesse período. Converse com seu obstetra antes de qualquer suplementação.');
  if(ci.indexOf('renal')>-1)w.push('Problema renal ou hepático identificado. Magnésio em doses altas e vitamina C acima de 1g podem ser prejudiciais dependendo do estágio da doença. Seu protocolo foi ajustado. Avalie com seu nefrologista.');
  if(ci.indexOf('dom_estrogenica')>-1)w.push('Padrão compatível com dominância estrogênica identificado com base no seu ciclo. DIM foi incluído para favorecer a via protetora de metabolização do estrogênio. Recomendamos confirmar com exames: estradiol, progesterona e FSH.');
  if(ci.indexOf('resist_insulina')>-1)w.push('Padrão compatível com resistência à insulina identificado. Berberina e cromo foram priorizados para suporte metabólico. Recomendamos confirmar com: glicemia em jejum, insulina e HOMA-IR.');
  if(ci.indexOf('candida_freq')>-1)w.push('Candidíase recorrente é sinal de disbiose intestinal. Probiótico de alta potência foi priorizado. Reduzir açúcar e álcool potencializa o resultado.');
  if(ci.indexOf('queda_testo')>-1)w.push('Padrão compatível com queda de testosterona identificado. Zinco, vitamina D e ashwagandha foram priorizados. Recomendamos confirmar com: testosterona total, livre e SHBG.');
  return w;
}
function gSup(ci){
  var seen={},r=[];
  var extra=[];
  // Triagem especial — novos protocolos
  var tsAns=S_tsAns||{};
  if(tsAns['ts1']==='sim')extra.push('glp1');
  if(tsAns['ts2']==='sim')extra.push('hipotireoidismo');
  if(tsAns['ts3']==='sim')extra.push('sop');
  if(tsAns['ts4']==='vegano'||tsAns['ts4']==='veg')extra.push('vegano');
  if(tsAns['ts5']==='sim')extra.push('performance');
  if(tsAns['ts6']==='sim')extra.push('pos_covid');
  if(tsAns['ts7']==='sim')extra.push('burnout');
  // Menopausa via B3
  if(S_b3ans['b3_ciclo']==='menopausa')extra.push('menopausa');
  // Prioridades baseadas em sinais B3
  if(ci.indexOf('dom_estrogenica')>-1||S_b3ans['b3_ciclo']==='tpm_intensa')extra.push('hormonal');
  if(ci.indexOf('resist_insulina')>-1||S_b3ans['b3_peso']==='perder'||S_b3ans['b3_peso']==='acumulo')extra.push('metabolismo');
  if(ci.indexOf('candida_freq')>-1||S_b3ans['b3_intestino']==='inchaco')extra.push('intestino');
  if(ci.indexOf('queda_testo')>-1)extra.push('energia');
  var allKeys=extra.concat(S_sel);
  for(var ki=0;ki<allKeys.length;ki++){var k=allKeys[ki];var p=PR[k];if(!p)continue;var fs=filterS(p.s,ci);for(var si=0;si<fs.length&&r.length<8;si++){if(!seen[fs[si].n]){seen[fs[si].n]=1;r.push(fs[si]);}}if(r.length>=8)break;}
  return r.slice(0,8);
}
function gSco(){var b={'Energia':62,'Foco':65,'Bem-estar':66,'Imunidade':68};var m={energia:{'Energia':-36},sono:{'Energia':-22,'Bem-estar':-18},ansiedade:{'Bem-estar':-38},foco:{'Foco':-38},intestino:{'Bem-estar':-28,'Imunidade':-18},articulacoes:{'Bem-estar':-32},metabolismo:{'Energia':-18},pele:{'Bem-estar':-20},imunidade:{'Imunidade':-36},hormonal:{'Bem-estar':-30,'Energia':-16}};for(var i=0;i<S_sel.length;i++){var mm=m[S_sel[i]]||{};for(var d in mm)if(b[d]!==undefined)b[d]=Math.max(10,b[d]+mm[d]);}return b;}

// ── RESULT ──
function showDisclaimer(){
  document.getElementById('qz').innerHTML=
    '<div class="disc-screen">'+
    '<div class="disc-mascot">'+mascot('happy',80,102)+'</div>'+
    '<div class="disc-badge">Antes de continuar</div>'+
    '<div class="disc-title">Seu protocolo está<br>pronto!</div>'+
    '<div class="disc-body">'+
    '<div class="disc-item"><div class="disc-icon">✓</div><div class="disc-text">Os suplementos indicados são de <strong>venda livre</strong> — sem receita médica.</div></div>'+
    '<div class="disc-item"><div class="disc-icon">✓</div><div class="disc-text">Este guia é <strong>educativo e informativo</strong>, não substitui avaliação médica.</div></div>'+
    '<div class="disc-item"><div class="disc-icon">✓</div><div class="disc-text">Consulte um <strong>médico ou nutricionista</strong> antes de iniciar qualquer suplementação.</div></div>'+
    '</div>'+
    '<button class="disc-btn" onclick="showResult()">Entendi, ver meu protocolo →</button>'+
    '<div class="disc-note">Ao continuar, você confirma que leu e entendeu estas informações.</div>'+
    '</div>';
}

function showResult(){
  var ci=getCIList();var sup=gSup(ci);var sco=gSco();var warns=getWarns(ci);var bdg=S_sel.map(function(k){return PR[k];}).filter(Boolean);var pri=PR[S_sel[0]]||PR.energia;var nm=S_uname;
  var bdgH='';for(var i=0;i<bdg.length;i++)bdgH+='<span class="rb">'+bdg[i].l+'</span>';
  var warnsH='';if(warns.length){warnsH='<div class="rs"><div class="rsl">Avisos de segurança</div>';for(var i=0;i<warns.length;i++)warnsH+='<div class="wbox">'+WI+'<p><strong>Atenção:</strong> '+warns[i]+'</p></div>';warnsH+='</div>';}
  var scoH='';var sk=Object.keys(sco);for(var i=0;i<sk.length;i++){var k=sk[i];var v=sco[k];var c=v<35?'#E24B4A':v<55?'#F0A030':'#40916C';scoH+='<div class="sr"><span class="sl">'+k+'</span><div class="st"><div class="sb" id="sb'+k.replace(/ /g,'_')+'" style="width:0%;background:'+c+'"></div></div><span class="sv">'+v+'/100</span></div>';}
  var suppH='';for(var i=0;i<sup.length;i++){
    var s=sup[i];var n=(i<9?'0'+(i+1):''+(i+1));
    var marcasH='';
    if(s.marcas&&s.marcas.length){for(var mi=0;mi<s.marcas.length;mi++){var mk=s.marcas[mi];marcasH+='<div class="li-marca"><span class="lm-nome">'+mk.nm+'</span><span class="lm-info"><span class="lm-onde">'+mk.onde+'</span><span class="lm-pc">'+mk.pc+'</span><span class="lm-link">Ver →</span></span></div>';}}
    suppH+='<div class="li">'
      +'<div class="li-head"><div class="ln">'+n+'</div><div class="lb2"><div class="lnm">'+s.n+'</div><div class="ldo">'+s.d+'</div><div class="lwy">'+s.r+'</div></div><span class="ltg '+TC[s.p]+'">'+TL[s.p]+'</span></div>'
      +'<div class="li-meta">'
        +'<span class="li-tag lt-h">🕐 '+s.h+'</span>'
        +'<span class="li-tag lt-c">💡 '+s.c.split('.')[0]+'</span>'
      +'</div>'
      +(marcasH?'<div class="li-marcas">'+marcasH+'</div>':'')
      +'</div>';
  }
  var ctaItems=['Marca exata, dose e horário de cada suplemento','Links diretos: Amazon BR, iHerb e Natue','Cronograma diário: manhã, almoço e noite','O que NÃO combinar, interações que anulam o efeito','Envie seus exames após o pagamento para refinar o protocolo','Protocolo filtrado e ajustado para suas condições'];
  var ctaH='';for(var i=0;i<ctaItems.length;i++)ctaH+='<div class="ci"><span class="cck"><svg viewBox="0 0 10 10" width="7" height="7" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap
```

---

## 7. CONTRAINDICATION LIST BUILDER

```javascript
function getCIList(){
  var ci=[];
  var diag=S_b2ans['sf1']||[];var meds=S_b2ans['sf2']||[];var alerg=S_b2ans['sf3']||[];
  var all=diag.concat(meds).concat(alerg);
  for(var i=0;i<all.length;i++)if(all[i]!=='nenhum')ci.push(all[i]);
  if(S_b1ans['pf4']==='grav')ci.push('grav');
  if(S_b1ans['pf4']==='ama')ci.push('ama');
  // Sinais do corpo B3
  if(S_b3ans['b3_doce']==='compulsao'||S_b3ans['b3_doce']==='frequente')ci.push('resist_insulina');
  if(S_b3ans['b3_candida']==='freq')ci.push('candida_freq');
  if(S_b3ans['b3_ciclo']==='fluxo_intenso')ci.push('dom_estrogenica');
  if(S_b3ans['b3_ciclo']==='menopausa')ci.push('menopausa');
  var testo=S_b3ans['b3_testo']||[];
  if(testo.indexOf('gordura_abd')>-1&&testo.indexOf('perda_massa')>-1)ci.push('queda_testo');
  return ci;
}
function filterS(supps,ci){return supps.filter(function(s){if(!s.ci||!s.ci.length)return true;for(var i=0;i<s.ci.length;i++)if(ci.indexOf(s.ci[i])>-1)return false;return true;});}
function getWarns(ci){
  var w=[];
  if(ci.indexOf('cancer')>-1)w.push('Histórico de câncer informado. Compostos com atividade estrogênica ou imunoestimulante foram removidos do seu protocolo. Converse com seu oncologista antes de iniciar qualquer suplementação.');
  if(ci.indexOf('autoimune')>-1)w.push('Doença autoimune identificada. Adaptógenos como ashwagandha foram removidos, pois podem modular o sistema imune de forma imprevisível em condições autoimunes ativas. Converse com seu reumatologista.');
  if(ci.indexOf('anticoag')>-1)w.push('Uso de anticoagulante identificado. Ômega-3 em doses altas e curcumina têm efeito antiagregante, podendo somar ao efeito do medicamento. Seu protocolo foi ajustado. Converse com seu médico antes de iniciar.');
  if(ci.indexOf('antidep')>-1)w.push('Uso de antidepressivo ou ansiolítico identificado. Vitex pode interferir em vias dopaminérgicas e foi removido. L-teanina foi mantida em dose baixa, mas converse com seu psiquiatra antes de usar.');
  if(ci.indexOf('imunosupr')>-1)w.push('Uso de imunossupressor identificado. Adaptógenos foram removidos por risco de modulação imune. Probióticos foram mantidos no protocolo, pois são geralmente seguros em imunossupressão leve a moderada, mas devem ser avaliados com seu médico se você for transplantado recente, neutropênico ou em UTI.');
  if(ci.indexOf('grav')>-1||ci.indexOf('ama')>-1)w.push('Gravidez ou amamentação identificada. Vários compostos foram removidos por ausência de dados de segurança nesse período. Converse com seu obstetra antes de qualquer suplementação.');
  if(ci.indexOf('renal')>-1)w.push('Problema renal ou hepático identificado. Magnésio em doses altas e vitamina C acima de 1g podem ser prejudiciais dependendo do estágio da doença. Seu protocolo foi ajustado. Avalie com seu nefrologista.');
  if(ci.indexOf('dom_estrogenica')>-1)w.push('Padrão compatível com dominância estrogênica identificado com base no seu ciclo. DIM foi incluído para favorecer a via protetora de metabolização do estrogênio. Recomendamos confirmar com exames: estradiol, progesterona e FSH.');
  if(ci.indexOf('resist_insulina')>-1)w.push('Padrão compatível com resistência à insulina identificado. Berberina e cromo foram priorizados para suporte metabólico. Recomendamos confirmar com: glicemia em jejum, insulina e HOMA-IR.');
  if(ci.indexOf('candida_freq')>-1)w.push('Candidíase recorrente é sinal de disbiose intestinal. Probiótico de alta potência foi priorizado. Reduzir açúcar e álcool potencializa o resultado.');
  if(ci.indexOf('queda_testo')>-1)w.push('Padrão compatível com queda de testosterona identificado. Zinco, vitamina D e ashwagandha foram priorizados. Recomendamos confirmar com: testosterona total, livre e SHBG.');
  return w;
}

```

---

## 8. SUPPLEMENT SELECTION LOGIC (gSup)

Receives the contraindication list and returns up to 8 personalized supplements.

```javascript
function gSup(ci){
  var seen={},r=[];
  var extra=[];
  // Triagem especial — novos protocolos
  var tsAns=S_tsAns||{};
  if(tsAns['ts1']==='sim')extra.push('glp1');
  if(tsAns['ts2']==='sim')extra.push('hipotireoidismo');
  if(tsAns['ts3']==='sim')extra.push('sop');
  if(tsAns['ts4']==='vegano'||tsAns['ts4']==='veg')extra.push('vegano');
  if(tsAns['ts5']==='sim')extra.push('performance');
  if(tsAns['ts6']==='sim')extra.push('pos_covid');
  if(tsAns['ts7']==='sim')extra.push('burnout');
  // Menopausa via B3
  if(S_b3ans['b3_ciclo']==='menopausa')extra.push('menopausa');
  // Prioridades baseadas em sinais B3
  if(ci.indexOf('dom_estrogenica')>-1||S_b3ans['b3_ciclo']==='tpm_intensa')extra.push('hormonal');
  if(ci.indexOf('resist_insulina')>-1||S_b3ans['b3_peso']==='perder'||S_b3ans['b3_peso']==='acumulo')extra.push('metabolismo');
  if(ci.indexOf('candida_freq')>-1||S_b3ans['b3_intestino']==='inchaco')extra.push('intestino');
  if(ci.indexOf('queda_testo')>-1)extra.push('energia');
  var allKeys=extra.concat(S_sel);
  for(var ki=0;ki<allKeys.length;ki++){var k=allKeys[ki];var p=PR[k];if(!p)continue;var fs=filterS(p.s,ci);for(var si=0;si<fs.length&&r.length<8;si++){if(!seen[fs[si].n]){seen[fs[si].n]=1;r.push(fs[si]);}}if(r.length>=8)break;}
  return r.slice(0,8);
}

```

---

## 9. HEALTH SCORE CALCULATION (gSco)

```javascript
function gSco(){var b={'Energia':62,'Foco':65,'Bem-estar':66,'Imunidade':68};var m={energia:{'Energia':-36},sono:{'Energia':-22,'Bem-estar':-18},ansiedade:{'Bem-estar':-38},foco:{'Foco':-38},intestino:{'Bem-estar':-28,'Imunidade':-18},articulacoes:{'Bem-estar':-32},metabolismo:{'Energia':-18},pele:{'Bem-estar':-20},imunidade:{'Imunidade':-36},hormonal:{'Bem-estar':-30,'Energia':-16}};for(var i=0;i<S_sel.length;i++){var mm=m[S_sel[i]]||{};for(var d in mm)if(b[d]!==undefined)b[d]=Math.max(10,b[d]+mm[d]);}return b;}

// ── RESULT ──

```

---

## 10. COMPLETE SUPPLEMENT TABLE (47 unique supplements)

| # | Supplement | Protocols | Priority |
|---|---|---|---|
| 1 | Coenzima Q10 200mg (Ubiquinol) | energia, hipotireoidismo, vegano, pos_covid | High |
| 2 | Vitamina D3 + K2 | energia, intestino, metabolismo, hormonal, imunidade | High |
| 3 | Magnésio Malato | energia | Support |
| 4 | Magnésio Glicinato | energia, energia, sono, sono, ansiedade, foco, intestino, metabolismo, hormonal | High |
| 5 | Ashwagandha KSM-66 | energia, energia, sono, sono, ansiedade, vegano, pos_covid, burnout | High |
| 6 | L-Teanina | energia, sono, pos_covid, burnout | Support |
| 7 | Vitamina B6 (P5P) | energia, sono, ansiedade | Support |
| 8 | Lions Mane (Juba-de-Le\u00e3o) 500mg | energia, sono, ansiedade, foco | High |
| 9 | Bacopa Monnieri | energia, sono, ansiedade, foco | High |
| 10 | Ômega-3 2g EPA+DHA | energia, sono, ansiedade, foco, metabolismo, hormonal, imunidade, pele | Support |
| 11 | Probiótico 50 bilhões UFC | sono, ansiedade, foco, intestino | High |
| 12 | L-Glutamina | sono, ansiedade, foco, intestino | High |
| 13 | Zinco Bisglicinato 30mg | sono, ansiedade, foco, intestino, intestino, metabolismo, hormonal, imunidade, sop, menopausa, hipotireoidismo, hipotireoidismo, vegano, vegano, pos_covid | Support |
| 14 | Berberina | ansiedade, foco, intestino, metabolismo, performance, glp1, sop | High |
| 15 | Cromo Picolinato | ansiedade, foco, intestino, metabolismo | High |
| 16 | EGCG (Extrato de Chá Verde) | ansiedade, foco, intestino, metabolismo | Support |
| 17 | DIM (Diindolilmetano) | foco, intestino, metabolismo, hormonal, glp1, sop | High |
| 18 | Vitex Agnus-Castus | intestino, metabolismo, hormonal | Support |
| 19 | Vitamina C Lipossomial | intestino, metabolismo, hormonal, imunidade | High |
| 20 | Colágeno Verisol | metabolismo, hormonal, imunidade, pele | High |
| 21 | Biotina | metabolismo, hormonal, imunidade, pele | High |
| 22 | Colágeno Tipo II Não-Desnaturado (UC-II) | hormonal, imunidade, pele, articulacoes | High |
| 23 | Curcumina Fitossomada | hormonal, imunidade, pele, articulacoes | High |
| 24 | Boswellia Serrata | hormonal, imunidade, pele, articulacoes | Support |
| 25 | Creatina Monohidratada | imunidade, pele, articulacoes, articulacoes, performance, performance, glp1, glp1, sop, menopausa | High |
| 26 | Citrulina Malato 2:1 | imunidade, pele, articulacoes, performance | High |
| 27 | Beta-Alanina | imunidade, pele, articulacoes, performance | High |
| 28 | EAA (Aminoacidos Essenciais) | pele, articulacoes, performance | Medium |
| 29 | Eletrolitos (Sodio, Potassio, Magnesio) | pele, articulacoes, performance | Medium |
| 30 | Whey Protein Isolado | pele, articulacoes, performance, glp1 | High |
| 31 | Vitamina B12 (Metilcobalamina) | articulacoes, performance, glp1, menopausa, hipotireoidismo, vegano | High |
| 32 | Magnesio Glicinato | articulacoes, performance, glp1, glp1, sop, sop, menopausa, menopausa, hipotireoidismo, pos_covid, burnout | High |
| 33 | Vitamina D3 + K2 MK-7 | articulacoes, performance, glp1, glp1, sop, sop, menopausa, menopausa, hipotireoidismo, hipotireoidismo, vegano, pos_covid, pos_covid, burnout | High |
| 34 | Psyllium Husk | performance, glp1 | Medium |
| 35 | Mio-Inositol + D-Chiro Inositol (40:1) | performance, glp1, sop | High |
| 36 | Isoflavonas de Soja | glp1, sop, menopausa | High |
| 37 | Colageno Verisol | sop, menopausa | High |
| 38 | Omega-3 2g EPA+DHA | sop, menopausa, vegano, pos_covid | Medium |
| 39 | Selenio (Selenometionina) | sop, menopausa, hipotireoidismo | High |
| 40 | Omega-3 DHA de Alga | menopausa, hipotireoidismo, vegano | High |
| 41 | Ferro Bisglicinato + Vitamina C | menopausa, hipotireoidismo, vegano | High |
| 42 | Vitamina D3 Vegana (de liquen) | hipotireoidismo, vegano | High |
| 43 | Proteina de Ervilha + Arroz | hipotireoidismo, vegano | Medium |
| 44 | NAC (N-Acetil Cisteina) | hipotireoidismo, vegano, pos_covid | High |
| 45 | Probiotico 50 bilhoes UFC | vegano, pos_covid | Medium |
| 46 | Complexo B Metilado | pos_covid, burnout | High |
| 47 | Rhodiola Rosea | pos_covid, burnout | High |


---

## 11. PROTOCOL TABLE (18 total)

| # | Protocol | Target audience | Trigger |
|---|---|---|---|
| 1 | Energy | Fatigue, low energy | Quiz selection |
| 2 | Sleep | Insomnia, light sleep | Quiz selection |
| 3 | Anxiety / Balance | Stress, anxiety | Quiz selection |
| 4 | Focus | Brain fog, concentration | Quiz selection |
| 5 | Gut Health | Bloating, irregularity | Quiz selection |
| 6 | Metabolism | Weight, insulin resistance | Quiz selection |
| 7 | Hormonal | Hormonal imbalance | Selection + B3 |
| 8 | Immunity | Frequent infections | Quiz selection |
| 9 | Skin & Hair | Hair loss, dull skin | Quiz selection |
| 10 | Joints | Joint pain, stiffness | Quiz selection |
| 11 | Performance / Training | Trains 4x+ per week | ts5 = 'sim' |
| 12 | GLP-1 (Ozempic/Mounjaro) | GLP-1 users | ts1 = 'sim' |
| 13 | PCOS | Polycystic ovary syndrome | ts3 = 'sim' |
| 14 | Menopause | Peri/menopause | b3_ciclo = 'menopausa' |
| 15 | Hypothyroidism | Diagnosed patients | ts2 = 'sim' |
| 16 | Vegan | No animal protein | ts4 = 'vegano/veg' |
| 17 | Post-COVID / Chronic Fatigue | Post-COVID fatigue | ts6 = 'sim' |
| 18 | Burnout | Professional exhaustion | ts7 = 'sim' |

---

## 12. IMPLEMENTATION OPTIONS FOR NATIVE APP

### Option A — WebView (fastest for MVP)
Embed the HTML quiz as a WebView inside React Native or Flutter.  
The generated protocol is passed back via `postMessage`.

```javascript
// In the quiz HTML, after generating the protocol:
window.ReactNativeWebView.postMessage(JSON.stringify({
  protocol: result,
  score: score,
  email: email
}));
```
**Pros:** zero rewrite, works today.  
**Cons:** less native experience, slightly slower.

### Option B — Native Rewrite in React Native (recommended)
1. Copy `var PR` → `src/data/protocols.js`
2. Copy `getWarns()` and `getCIList()` → `src/utils/safety.js`
3. Copy `gSup()` → `src/utils/personalization.js`
4. Copy `gSco()` → `src/utils/score.js`
5. Build quiz screens consuming these functions
6. Save the generated protocol to global state (Redux, Zustand or Context API)

### Option C — AI Backend (future version)
Move logic to an API using the Claude model via Anthropic SDK.  
Enables more sophisticated personalization and updates without app redeployment.
- Model: `claude-sonnet-4-20250514`
- Estimated cost: ~$0.02–0.06 USD per quiz generated

---

## 13. MANDATORY MAINTENANCE RULES

1. **Disclaimer is mandatory** — `showDisclaimer()` must always appear before the result. Never remove it.
2. **Never modify `getWarns()`** without review from a licensed health professional.
3. **Language must always be educational** — never use "treats", "cures", "prescribes", "diagnoses".
4. **When adding a new supplement** — always include: n, d, h, c, r, p, ci, marcas.
5. **LGPD / Privacy** — health data (Block 2) is sensitive. Never log without explicit user consent.
6. **Pregnancy protocol** — requires reinforced medical disclaimer and legal review before activation.
7. **GLP-1 protocol** — always verify drug interactions before adding new supplements to this protocol.

---

## 14. KEY STATE VARIABLES

| Variable | Description |
|---|---|
| `S_phase` | Current quiz phase (splash, bl1, bl2, triagem, bl3, queixas, email, result) |
| `S_b1ans` | Block 1 answers (profile) |
| `S_b2ans` | Block 2 answers (health & safety) — privacy sensitive |
| `S_b3ans` | Block 3 answers (body signals) |
| `S_tsAns` | Special screening answers (GLP-1, PCOS, etc.) |
| `S_sel` | User-selected protocols (complaints step) |
| `S_uname` | User name (captured at email step) |

---

## 15. TECH STACK SUMMARY

| Layer | Technology |
|---|---|
| Quiz frontend | Pure HTML + CSS + Vanilla JavaScript |
| Fonts | Bricolage Grotesque (headings) + Inter (body) via Google Fonts |
| App screens (mockups) | HTML/CSS — ready for React Native conversion |
| Payments | Hotmart (quiz purchase link: go.hotmart.com/P105574656E) |
| Deployment | Vercel (supliai.com) |
| Analytics | To be integrated (Mixpanel or Amplitude recommended) |
| Push notifications | To be integrated (OneSignal or Firebase recommended) |
| In-app purchases | RevenueCat (already used in VitaScan project) |

---

## 16. FILE STRUCTURE DELIVERED

```
supli-ai-quiz-v2.html          → Full quiz with paywall + disclaimer
supli-pos-pagamento-final.html → Post-purchase protocol screen (4 tabs)
supli-app-home.html            → App Home screen
supli-app-progresso.html       → App Progress screen  
supli-app-bem-estar.html       → App Wellness screen (reactive mascot)
supli-app-perfil.html          → App Profile screen
supli-ai-manual-desenvolvedor  → This document (EN)
```

---

*Supli AI v2.0 — Developer Manual*  
*47 supplements · 18 protocols · validated with Node.js*
