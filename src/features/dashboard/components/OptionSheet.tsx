/* eslint-disable react-native/no-inline-styles */
import { Modal, Pressable, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import { SheetRow } from './SheetRow';

export interface SheetOption {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

export interface OptionSheetProps {
  visible: boolean;
  title: string;
  options: readonly SheetOption[];
  onClose: () => void;
}

export function OptionSheet({
  visible,
  title,
  options,
  onClose,
}: OptionSheetProps) {
  const theme = useAppTheme();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar menu"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: theme.colors.overlay,
          }}
        />
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderTopLeftRadius: theme.radius.lg,
            borderTopRightRadius: theme.radius.lg,
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.xl,
            gap: theme.spacing.xs,
          }}
        >
          <AppText variant="heading">{title}</AppText>
          {options.map(option => (
            <SheetRow
              key={option.label}
              label={option.label}
              destructive={option.destructive ?? false}
              onPress={() => {
                onClose();
                option.onPress();
              }}
            />
          ))}
          <SheetRow label="Cancelar" cancel onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}
