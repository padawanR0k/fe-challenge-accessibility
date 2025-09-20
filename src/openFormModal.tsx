import { overlay } from 'overlay-kit';
import { Modal } from './components/Modal';

export function openFormModal() {
  overlay.open(({ isOpen, close }) => (
    <Modal isOpen={isOpen} onClose={close} />
  ));
}
