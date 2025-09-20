import { Button } from '@mantine/core';
import { openFormModal } from './openFormModal';

const ModalFormPage = () => {
  const handleButtonClick = () => {
    openFormModal();
  };

  return (
    <div>
      ModalFormPage
      <Button onClick={handleButtonClick}>Open Modal</Button>
    </div>
  );
};

export default ModalFormPage;
