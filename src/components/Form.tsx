import { Stack, Input } from '@mantine/core';
import { useState } from 'react';

const emailErrorId = 'email-input-error-message';

export const Form = () => {
  const [formData, setFormData] = useState({
    email: '',
    name: '',
  });

  const [errors, setErrors] = useState({
    email: '',
  });

  const validateEmail = (value: string) => {
    if (value.trim() === '') {
      return '';
    }

    const isValidEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(value);
    return isValidEmail ? '' : '이메일 형식에 맞게 입력해주세요.';
  };

  const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, email: value }));

    const emailError = validateEmail(value);
    setErrors((prev) => ({ ...prev, email: emailError }));
  };

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, name: value }));
  };

  return (
    <Stack>
      <Input.Wrapper required label="Email">
        <Input
          data-testid="email-input"
          type="email"
          title="이메일 형식에 맞게 입력해주세요."
          aria-describedby={emailErrorId}
          value={formData.email}
          onChange={handleEmailChange}
        />
        {errors.email && (
          <Input.Error id={emailErrorId} role="alert">
            {errors.email}
          </Input.Error>
        )}
      </Input.Wrapper>
      <Input.Wrapper label="Name">
        <Input
          data-testid="name-input"
          value={formData.name}
          onChange={handleNameChange}
        />
      </Input.Wrapper>
    </Stack>
  );
};
