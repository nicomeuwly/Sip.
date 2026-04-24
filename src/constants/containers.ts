import type { Container } from '@/types';

export const Containers: Container[] = [
  { key: 'glass', label: 'Verre', volumeMl: 250, icon: 'wine-outline' },
  { key: 'bottle', label: 'Bouteille', volumeMl: 500, icon: 'water-outline' },
  { key: 'gourd', label: 'Gourde', volumeMl: 750, icon: 'flask-outline' },
  { key: 'custom', label: 'Autre', volumeMl: 100, icon: 'ellipsis-horizontal' },
];

export const DEFAULT_VOLUME_ML = 250;
