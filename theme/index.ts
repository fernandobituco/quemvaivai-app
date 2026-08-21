import { darkPalette, lightPalette } from './palette';

export const getTheme = (mode: 'light' | 'dark') => ({
  palette: mode === 'light' ? lightPalette : darkPalette,

  shape: {
    borderRadius: 12,
  },

  typography: {
    fontFamily: 'Inter',
  },

  shadows:
    mode === 'light'
      ? Array(25).fill('none')
      : Array(25)
          .fill('none')
          .map(
            (_, index) =>
              `0px ${index}px 10px rgba(0, 0, 0, 0.1)`
          ),
});

export { darkPalette, lightPalette };

export default getTheme;