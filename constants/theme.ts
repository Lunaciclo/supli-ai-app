export const theme = {
  bg: '#F5F2EC',
  white: '#FFFFFF',
  black: '#111111',
  accent: '#2D6A4F',
  accentLight: '#74C69D',
  accentPale: '#D8F0E5',
  purple: '#8B7FD4',
  purpleLight: '#C4BFEE',
  purplePale: '#ECEAFC',
  border: '#E2DDD4',
  gray: '#6B7280',
  grayLight: '#9CA3AF',
  card: '#FFFFFF',
  danger: '#EF4444',
  warning: '#F59E0B',

  radius: {
    sm: 8,
    md: 12,
    lg: 20,
    xl: 28,
    full: 999,
  },

  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 4,
    },
  },
} as const;
