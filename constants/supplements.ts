export interface Supplement {
  id: string;
  name: string;
  dose: string;
  timing: string;
  brand: string;
  emoji: string;
  reason: string;
  priority: 'alta' | 'media';
}

export interface QuizAnswers {
  goals: string[];
  symptoms: string[];
  diet: string;
  exercise: string;
  hasBloodTest: boolean;
}

const DB: Record<string, Omit<Supplement, 'priority'>> = {
  vitaminD3: {
    id: 'vitamin-d3',
    name: 'Vitamina D3+K2',
    dose: '5.000 UI + 100mcg',
    timing: 'Manhã com refeição',
    brand: 'Sundown Naturals',
    emoji: '☀️',
    reason: 'Imunidade, ossos e regulação hormonal',
  },
  omega3: {
    id: 'omega-3',
    name: 'Ômega-3 EPA+DHA',
    dose: '2g (EPA+DHA)',
    timing: 'Almoço com refeição',
    brand: 'Vit Gold',
    emoji: '🐟',
    reason: 'Anti-inflamatório e suporte cognitivo',
  },
  magnesiumGlycinate: {
    id: 'magnesium-glycinate',
    name: 'Magnésio Glicinato',
    dose: '400mg',
    timing: 'Noite, 1h antes de dormir',
    brand: 'Now Foods',
    emoji: '🌙',
    reason: 'Sono profundo e recuperação muscular',
  },
  b12: {
    id: 'b12',
    name: 'Vitamina B12 (Metilcobalamina)',
    dose: '1.000mcg',
    timing: 'Manhã em jejum',
    brand: 'Natrol',
    emoji: '⚡',
    reason: 'Energia, foco e saúde neurológica',
  },
  creatine: {
    id: 'creatine',
    name: 'Creatina Monoidratada',
    dose: '5g',
    timing: 'Pós-treino ou manhã',
    brand: 'Optimum Nutrition',
    emoji: '💪',
    reason: 'Força, volume muscular e cognição',
  },
  zinc: {
    id: 'zinc',
    name: 'Zinco + Cobre',
    dose: '15mg + 2mg',
    timing: 'Noite com refeição',
    brand: 'Now Foods',
    emoji: '🛡️',
    reason: 'Imunidade, testosterona e pele',
  },
  lionsMane: {
    id: 'lions-mane',
    name: 'Juba de Leão (Lion\'s Mane)',
    dose: '500mg',
    timing: 'Manhã com café',
    brand: 'Host Defense',
    emoji: '🧠',
    reason: 'Foco, memória e neuroplasticidade',
  },
  lTheanine: {
    id: 'l-theanine',
    name: 'L-Teanina',
    dose: '200mg',
    timing: 'Manhã com cafeína',
    brand: 'Now Foods',
    emoji: '🍵',
    reason: 'Calma focada sem sedação',
  },
  melatonin: {
    id: 'melatonin',
    name: 'Melatonina',
    dose: '0,5–1mg',
    timing: '30min antes de dormir',
    brand: 'Life Extension',
    emoji: '😴',
    reason: 'Regulação do ciclo circadiano',
  },
  biotin: {
    id: 'biotin',
    name: 'Biotina + Colágeno',
    dose: '5.000mcg + 5g',
    timing: 'Manhã',
    brand: 'Vital Proteins',
    emoji: '💇',
    reason: 'Cabelo, pele e unhas',
  },
  turmeric: {
    id: 'turmeric',
    name: 'Cúrcuma + Piperina',
    dose: '500mg + 5mg',
    timing: 'Almoço e jantar',
    brand: 'Doctor\'s Best',
    emoji: '🌿',
    reason: 'Anti-inflamatório potente para articulações',
  },
  elderberry: {
    id: 'elderberry',
    name: 'Sabugueiro (Elderberry)',
    dose: '500mg',
    timing: 'Manhã',
    brand: 'Gaia Herbs',
    emoji: '🫐',
    reason: 'Imunidade e antioxidantes',
  },
  berberine: {
    id: 'berberine',
    name: 'Berberina',
    dose: '500mg',
    timing: 'Antes das refeições',
    brand: 'Thorne',
    emoji: '🌱',
    reason: 'Metabolismo de glicose e peso saudável',
  },
  algaeOmega: {
    id: 'algae-omega',
    name: 'Ômega-3 de Algas',
    dose: '250mg DHA+EPA',
    timing: 'Almoço',
    brand: 'Nordic Naturals',
    emoji: '🌊',
    reason: 'Ômega-3 vegano de alta biodisponibilidade',
  },
};

export function generateProtocol(answers: QuizAnswers): Supplement[] {
  const selected = new Set<string>();

  selected.add('vitaminD3');
  selected.add('omega3');

  if (answers.goals.includes('energy') || answers.symptoms.includes('fatigue')) {
    selected.add('b12');
  }
  if (answers.goals.includes('focus') || answers.symptoms.includes('poor-focus')) {
    selected.add('lionsMane');
    selected.add('lTheanine');
  }
  if (answers.goals.includes('sleep') || answers.symptoms.includes('poor-sleep')) {
    selected.add('magnesiumGlycinate');
    selected.add('melatonin');
  }
  if (answers.goals.includes('immunity')) {
    selected.add('zinc');
    selected.add('elderberry');
  }
  if (answers.goals.includes('muscle') || answers.exercise === '3-4' || answers.exercise === '5+') {
    selected.add('creatine');
  }
  if (answers.symptoms.includes('hair-loss')) {
    selected.add('biotin');
  }
  if (answers.symptoms.includes('joint-pain')) {
    selected.add('turmeric');
  }
  if (answers.goals.includes('weight')) {
    selected.add('berberine');
  }
  if (answers.diet === 'vegan' || answers.diet === 'vegetarian') {
    selected.add('b12');
    selected.delete('omega3');
    selected.add('algaeOmega');
  }
  if (!selected.has('magnesiumGlycinate') && selected.size < 5) {
    selected.add('magnesiumGlycinate');
  }

  const ids = Array.from(selected).slice(0, 6);
  return ids.map((key, i) => ({
    ...DB[key],
    priority: i < 3 ? 'alta' : 'media',
  }));
}
