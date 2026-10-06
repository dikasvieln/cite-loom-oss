import './scss/index.scss';

export function designTokens(): string {
  return 'design-tokens';
}

export const tokens = {
  colors: {
    primary: '#06B6D4',
    neutral: {
      100: '#F5F7FA',
      200: '#DEE1E6',
      800: '#1A1D26',
    },
  },
  radius: {
    pill: '9999px',
  },
} as const;
