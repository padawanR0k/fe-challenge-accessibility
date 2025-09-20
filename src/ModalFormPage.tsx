import { Button, Input, Stack } from '@mantine/core';
import { openFormModal } from './openFormModal';

const ModalFormPage = () => {
  const handleButtonClick = () => {
    openFormModal({
      title: '정말로 계속하시겠어요?',
      body: <Form />,
      okText: '네',
      cancelText: '아니요',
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

const Form = () => {
  return (
    <Stack>
      <Input.Wrapper label="Email">
        <Input type="email" data-testid="email-input" />
      </Input.Wrapper>
      <Input.Wrapper label="Name">
        <Input data-testid="name-input" />
      </Input.Wrapper>
    </Stack>
  );
};
