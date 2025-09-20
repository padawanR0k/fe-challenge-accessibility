import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OverlayProvider } from 'overlay-kit';
import ModalFormPage from './ModalFormPage';
import { MantineProvider } from '@mantine/core';

const TestModalComponent = () => {
  return (
    <MantineProvider>
      <OverlayProvider>
        <ModalFormPage />
      </OverlayProvider>
    </MantineProvider>
  );
};

describe('ModalFormPage - 요구사항 테스트', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
  });

  afterEach(() => {});

  describe('모달 닫기 기능', () => {
    it('ESC 키를 누르면 모달이 닫혀야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('open-modal-button');
      await user.click(triggerButton);

      // 모달이 열렸는지 확인
      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      // ESC 키 누르기
      await user.keyboard('{Escape}');

      // 모달이 닫혔는지 확인
      await waitFor(() => {
        expect(screen.queryByTestId('modal-overlay')).not.toBeInTheDocument();
      });
    });

    it('오버레이 영역을 클릭하면 모달이 닫혀야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('open-modal-button');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      const modalOverlay = screen.getByTestId('modal-overlay');
      await user.click(modalOverlay);

      await waitFor(() => {
        expect(screen.queryByTestId('modal-overlay')).not.toBeInTheDocument();
      });
    });
  });

  describe('포커스 관리', () => {
    it('모달이 열리면 제목 요소로 포커스가 이동해야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('open-modal-button');
      await user.click(triggerButton);

      await waitFor(() => {
        const modalTitle = screen.queryByTestId('modal-title');
        expect(modalTitle).toHaveFocus();
      });
    });

    it('모달이 닫히면 트리거 버튼으로 포커스가 돌아와야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('open-modal-button');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(triggerButton).toHaveFocus();
      });
    });
  });

  describe('키보드 네비게이션', () => {
    it('Tab 키로 다음 요소로 이동할 수 있어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('open-modal-button');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.queryByTestId('modal-title')).toHaveFocus();
      });

      await user.tab();
      expect(screen.getByTestId('email-input')).toHaveFocus();

      await user.tab();
      expect(screen.getByTestId('name-input')).toHaveFocus();

      await user.tab();
      expect(screen.getByTestId('modal-cancel-button')).toHaveFocus();

      await user.tab();
      expect(screen.getByTestId('modal-ok-button')).toHaveFocus();
    });

    it('Shift+Tab 키로 이전 요소로 이동할 수 있어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('open-modal-button');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.queryByTestId('modal-title')).toHaveFocus();
      });

      // 마지막 요소로 이동
      await user.tab();
      await user.tab();
      await user.tab();
      await user.tab();
      expect(screen.getByTestId('modal-ok-button')).toHaveFocus();

      // 역방향 탭
      await user.tab({ shift: true });
      expect(screen.getByTestId('modal-cancel-button')).toHaveFocus();

      await user.tab({ shift: true });
      expect(screen.getByTestId('name-input')).toHaveFocus();
    });
  });

  describe('폼 유효성 검사', () => {
    it('유효하지 않은 이메일 입력 시 오류 메시지가 표시되어야 한다', async () => {
      render(<TestModalComponent />);

      await waitFor(() => {
        expect(screen.queryByTestId('modal-title')).toBeInTheDocument();
      });

      const emailInput = screen.getByTestId('email-input');
      await user.type(emailInput, 'invalid22.com');
      await user.tab();

      expect(
        screen.getByText('이메일 형식에 맞게 입력해주세요.'),
      ).toBeInTheDocument();
    });

    it('유효한 이메일 입력 시 오류 메시지가 표시되지 않아야 한다', async () => {
      render(<TestModalComponent />);

      await waitFor(() => {
        expect(screen.queryByTestId('modal-title')).toBeInTheDocument();
      });

      const emailInput = screen.getByTestId('email-input');
      await user.type(emailInput, 'valid@gmail.com');
      await user.tab();

      expect(
        screen.getByText('이메일 형식에 맞게 입력해주세요.'),
      ).not.toBeInTheDocument();
    });
  });
});
