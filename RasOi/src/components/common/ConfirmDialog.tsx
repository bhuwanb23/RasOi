import { Portal, Dialog, Button, Text } from 'react-native-paper';
interface Props {
  visible: boolean; title: string; body?: string;
  confirmLabel?: string; cancelLabel?: string;
  onConfirm: () => void; onCancel: () => void;
}
export function ConfirmDialog({ visible, title, body, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel }: Props) {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onCancel}>
        <Dialog.Title>{title}</Dialog.Title>
        {body ? <Dialog.Content><Text variant="bodyMedium">{body}</Text></Dialog.Content> : null}
        <Dialog.Actions>
          <Button onPress={onCancel}>{cancelLabel}</Button>
          <Button onPress={onConfirm} mode="contained-tonal">{confirmLabel}</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
