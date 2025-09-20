import { overlay } from 'overlay-kit';
import { Modal, type ModalProps } from './components/Modal';

export function openFormModal(modalProps: ModalProps) {
  overlay.open(({ isOpen, close }) => (
    <Modal {...modalProps} isOpen={isOpen} onClose={close} />
  ));
}
