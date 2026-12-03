import { useColorScheme } from 'react-native';
import {
  darkColors,
  lightColors,
  radius,
  shadow,
  spacing,
  typography,
} from './tokens';

export function useAppTheme() {
  const dark = useColorScheme() === 'dark';
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    spacing,
    radius,
    typography,
    shadow,
  };
}

export type AppTheme = ReturnType<typeof useAppTheme>;
