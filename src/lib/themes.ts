export type ThemeId =
  | 'sage'
  | 'rose'
  | 'terracotta'
  | 'navy'
  | 'lavender'
  | 'emerald';

export interface WeddingTheme {
  id: ThemeId;
  name: string;
  description: string;
  primary: string;
  primaryHover: string;
  primaryLight: string;
  secondary: string;
  secondaryLight: string;
  bg: string;
  muted: string;
  border: string;
  chartPalette: string[];
}

export const WEDDING_THEMES: WeddingTheme[] = [
  {
    id: 'sage',
    name: 'Sage & Ivory',
    description: 'Alami, tenang & klasik',
    primary: '#5E7361',
    primaryHover: '#4E6151',
    primaryLight: '#E9EFEA',
    secondary: '#C28B8C',
    secondaryLight: '#F7ECEC',
    bg: '#FAF8F5',
    muted: '#F3EFE9',
    border: '#E7E1D8',
    chartPalette: [
      '#5E7361',
      '#C28B8C',
      '#8DA18F',
      '#D4A5A5',
      '#A69888',
      '#6E8894',
      '#C9B199',
      '#7D6E65',
    ],
  },
  {
    id: 'rose',
    name: 'Dusty Rose & Blush',
    description: 'Romantis, lembut & hangat',
    primary: '#B56E73',
    primaryHover: '#9E5B60',
    primaryLight: '#F7EAEA',
    secondary: '#7A8F7D',
    secondaryLight: '#EDF2EE',
    bg: '#FCF8F8',
    muted: '#F5ECEC',
    border: '#EADCDC',
    chartPalette: [
      '#B56E73',
      '#7A8F7D',
      '#D49A9E',
      '#A3B5A5',
      '#C7A79B',
      '#8D7B82',
      '#DFC3C3',
      '#6D6875',
    ],
  },
  {
    id: 'terracotta',
    name: 'Terracotta & Sand',
    description: 'Earthy, rustic & intim',
    primary: '#B86348',
    primaryHover: '#9E523A',
    primaryLight: '#F7EAE5',
    secondary: '#6E7F6B',
    secondaryLight: '#ECF0EB',
    bg: '#FBF7F4',
    muted: '#F4ECE6',
    border: '#E8DDD5',
    chartPalette: [
      '#B86348',
      '#6E7F6B',
      '#D68C74',
      '#9BAE98',
      '#C9A67D',
      '#8B6D5C',
      '#E2C2B3',
      '#69625C',
    ],
  },
  {
    id: 'navy',
    name: 'Navy & Gold',
    description: 'Elegan, formal & megah',
    primary: '#2F486D',
    primaryHover: '#243856',
    primaryLight: '#E8EEF6',
    secondary: '#C59B5F',
    secondaryLight: '#F7F1E6',
    bg: '#F7F9FC',
    muted: '#EDF1F7',
    border: '#DCE2EC',
    chartPalette: [
      '#2F486D',
      '#C59B5F',
      '#5B7499',
      '#D9B887',
      '#8A99AD',
      '#6E7B8B',
      '#B5C2D4',
      '#7A6F64',
    ],
  },
  {
    id: 'lavender',
    name: 'Lavender & Pearl',
    description: 'Anggun, manis & modern',
    primary: '#74638A',
    primaryHover: '#605174',
    primaryLight: '#EFEBF5',
    secondary: '#B88B97',
    secondaryLight: '#F6ECEF',
    bg: '#F9F8FC',
    muted: '#F1EEF6',
    border: '#E3DDEC',
    chartPalette: [
      '#74638A',
      '#B88B97',
      '#9B8CB0',
      '#D1AEB7',
      '#8C99A6',
      '#A89BB8',
      '#C9BED9',
      '#7D7278',
    ],
  },
  {
    id: 'emerald',
    name: 'Emerald & Champagne',
    description: 'Mewah, segar & abadi',
    primary: '#2F6B55',
    primaryHover: '#245543',
    primaryLight: '#E4F0EB',
    secondary: '#C69C6D',
    secondaryLight: '#F7F0E7',
    bg: '#F6FAF8',
    muted: '#EBF3EF',
    border: '#D9E5DF',
    chartPalette: [
      '#2F6B55',
      '#C69C6D',
      '#5B947E',
      '#DBB992',
      '#85A89A',
      '#6F7F78',
      '#B8D1C7',
      '#8A7B6A',
    ],
  },
];

export function getThemeById(id?: string): WeddingTheme {
  return WEDDING_THEMES.find((t) => t.id === id) || WEDDING_THEMES[0];
}
