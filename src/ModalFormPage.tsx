import { Button } from '@mantine/core';
import { openFormModal } from './openFormModal';
import { Form } from './components/Form';

const ModalFormPage = () => {
  const handleButtonClick = () => {
    openFormModal({
      title: '폼 작성',
      body: <Form />,
      okText: '제출',
      cancelText: '취소',
      isOpen: true,
      onClose: () => {},
    });
  };

  return (
    <div>
      ModalFormPage
      <Button onClick={handleButtonClick} data-testid="open-modal-button">
        Open Modal
      </Button>
    </div>
  );
};

export default ModalFormPage;
