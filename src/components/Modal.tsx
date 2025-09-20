import { Button, Modal as MantineModal } from '@mantine/core';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Modal = ({ isOpen, onClose }: ModalProps) => {
  return (
    <MantineModal.Root opened={isOpen} onClose={onClose} data-testid="modal">
      <MantineModal.Overlay data-testid="modal-overlay" />
      <MantineModal.Content>
        <MantineModal.Header>
          <MantineModal.Title autoFocus tabIndex={0} data-testid="modal-title">
            정말로 계속하시겠어요?
          </MantineModal.Title>
        </MantineModal.Header>
        <MantineModal.Body>
          <Button onClick={onClose}>아니요</Button>
          <Button onClick={onClose}>네</Button>
        </MantineModal.Body>
      </MantineModal.Content>
    </MantineModal.Root>
  );
};
