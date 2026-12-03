import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';

export interface SectionHeaderProps {
  title: string;
  action?: ReactNode;
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.sm,
      }}
    >
      <AppText variant="heading">{title}</AppText>
      {action}
    </View>
  );
}
