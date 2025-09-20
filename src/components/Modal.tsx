import { Button, Flex, Modal as MantineModal } from '@mantine/core';
import type { ReactNode } from 'react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;

  title: ReactNode;
  body: ReactNode;
  okText: string;
  cancelText: string;
}

export const Modal = ({
  isOpen,
  onClose,
  title,
  body,
  okText,
  cancelText,
}: ModalProps) => {
  return (
    <MantineModal.Root opened={isOpen} onClose={onClose} data-testid="modal">
      <MantineModal.Overlay data-testid="modal-overlay" />
      <MantineModal.Content>
        <MantineModal.Header>
          <MantineModal.Title autoFocus tabIndex={0} data-testid="modal-title">
            {title}
          </MantineModal.Title>
        </MantineModal.Header>
        <MantineModal.Body>
          <MantineModal.Stack>
            {body}
            <Flex>
              <Button data-testid="modal-cancel-button" onClick={onClose}>
                {cancelText}
              </Button>
              <Button data-testid="modal-ok-button" onClick={onClose}>
                {okText}
              </Button>
            </Flex>
          </MantineModal.Stack>
        </MantineModal.Body>
      </MantineModal.Content>
    </MantineModal.Root>
  );
};
