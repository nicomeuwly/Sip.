interface Equivalent {
  thresholdMl: number;
  text: (totalMl: number) => string;
}

const EQUIVALENTS: Equivalent[] = [
  {
    thresholdMl: 0,
    text: () => 'Une goutte fait la mer. Continue.',
  },
  {
    thresholdMl: 250,
    text: () => "C'est l'équivalent d'un expresso.",
  },
  {
    thresholdMl: 500,
    text: () => 'Une larme de souris sèche du Sahara.',
  },
  {
    thresholdMl: 1000,
    text: (ml) => `${(ml / 1000).toFixed(1)} L — une petite flaque commence.`,
  },
  {
    thresholdMl: 2000,
    text: (ml) => `${(ml / 1000).toFixed(1)} L — tu pourrais arroser un cactus.`,
  },
  {
    thresholdMl: 5000,
    text: (ml) => `${(ml / 1000).toFixed(1)} L — de quoi remplir un aquarium de poisson rouge.`,
  },
  {
    thresholdMl: 10000,
    text: (ml) => `${(ml / 1000).toFixed(1)} L — un seau rempli à ras bord.`,
  },
  {
    thresholdMl: 50000,
    text: (ml) => `${(ml / 1000).toFixed(0)} L — une baignoire de bébé.`,
  },
  {
    thresholdMl: 150000,
    text: (ml) => `${(ml / 1000).toFixed(0)} L — une baignoire pleine. Impressionnant.`,
  },
  {
    thresholdMl: 1000000,
    text: (ml) => `${(ml / 1000000).toFixed(2)} m³ — tu dépasses un mini-spa.`,
  },
];

export function getAbsurdEquivalent(totalMl: number): string {
  const bucket = EQUIVALENTS.filter((e) => totalMl >= e.thresholdMl).pop() ?? EQUIVALENTS[0];
  return bucket.text(totalMl);
}
