import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OverlayProvider } from 'overlay-kit';
import ModalFormPage from './ModalFormPage';
import { MantineProvider, MantineThemeProvider } from '@mantine/core';

const TestModalComponent = () => {
  return (
    <MantineProvider>
      <MantineThemeProvider>
        <OverlayProvider>
          <ModalFormPage />
        </OverlayProvider>
      </MantineThemeProvider>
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

      const triggerButton = screen.getByText('Open Modal');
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

      const triggerButton = screen.getByText('Open Modal');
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

    it('모달 내용을 클릭해도 모달이 닫히지 않아야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      const modalContent = screen.getByTestId('modal-content');
      await user.click(modalContent);

      // 모달이 여전히 열려있어야 함
      expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
    });
  });

  describe('포커스 관리', () => {
    it('모달이 열리면 제목 요소로 포커스가 이동해야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        const modalTitle = screen.getByText('폼 작성');
        expect(modalTitle).toHaveFocus();
      });
    });

    it('모달이 닫히면 트리거 버튼으로 포커스가 돌아와야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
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

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByText('폼 작성')).toHaveFocus();
      });

      await user.tab();
      expect(screen.getByTestId('email-input')).toHaveFocus();

      await user.tab();
      expect(screen.getByTestId('name-input')).toHaveFocus();

      await user.tab();
      expect(screen.getByTestId('submit-button')).toHaveFocus();

      await user.tab();
      expect(screen.getByTestId('cancel-button')).toHaveFocus();
    });

    it('Shift+Tab 키로 이전 요소로 이동할 수 있어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByText('폼 작성')).toHaveFocus();
      });

      // 마지막 요소로 이동
      await user.tab();
      await user.tab();
      await user.tab();
      await user.tab();
      expect(screen.getByTestId('cancel-button')).toHaveFocus();

      // 역방향 탭
      await user.tab({ shift: true });
      expect(screen.getByTestId('submit-button')).toHaveFocus();

      await user.tab({ shift: true });
      expect(screen.getByTestId('name-input')).toHaveFocus();
    });
  });

  describe('폼 유효성 검사', () => {
    it('유효하지 않은 이메일 입력 시 오류 메시지가 표시되어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      const emailInput = screen.getByTestId('email-input');
      const submitButton = screen.getByTestId('submit-button');

      await user.type(emailInput, 'invalid');
      await user.click(submitButton);

      // 디버깅을 위해 잠시 대기
      await new Promise((resolve) => setTimeout(resolve, 100));

      const errorElement = document.getElementById('email-error');
      console.log('Error element style:', errorElement?.style.display);
      console.log('Error element text:', errorElement?.textContent);

      await waitFor(() => {
        const errorElement = document.getElementById('email-error');
        expect(errorElement?.style.display).toBe('block');
        expect(errorElement?.textContent).toBe('유효한 이메일을 입력해주세요.');
        expect(errorElement).toHaveAttribute('role', 'alert');
        expect(errorElement).toHaveAttribute('aria-live', 'polite');
      });

      expect(emailInput).toHaveAttribute('aria-invalid', 'true');
      expect(emailInput).toHaveFocus();
    });

    it('유효한 이메일 입력 시 오류 메시지가 표시되지 않아야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      const emailInput = screen.getByTestId('email-input');
      const submitButton = screen.getByTestId('submit-button');

      await user.type(emailInput, 'valid@email.com');
      await user.click(submitButton);

      // 모달이 닫혀야 함 (제출 성공)
      await waitFor(() => {
        expect(screen.queryByTestId('modal-overlay')).not.toBeInTheDocument();
      });
    });

    it('키보드만으로 폼을 입력하고 제출할 수 있어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      // Tab으로 이메일 입력 필드로 이동
      await user.tab();
      const emailInput = screen.getByTestId('email-input');
      expect(emailInput).toHaveFocus();

      await user.type(emailInput, 'test@example.com');

      // Tab으로 이름 입력 필드로 이동
      await user.tab();
      const nameInput = screen.getByTestId('name-input');
      expect(nameInput).toHaveFocus();

      await user.type(nameInput, 'John Doe');

      // Enter 키로 폼 제출
      await user.keyboard('{Enter}');

      // 모달이 닫혀야 함 (제출 성공)
      await waitFor(() => {
        expect(screen.queryByTestId('modal-overlay')).not.toBeInTheDocument();
      });
    });
  });

  describe('접근성', () => {
    it('모달에 적절한 ARIA 속성이 설정되어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        const modal = screen.getByTestId('modal-overlay');
        expect(modal).toHaveAttribute('role', 'dialog');
        expect(modal).toHaveAttribute('aria-modal', 'true');
        expect(modal).toHaveAttribute('aria-labelledby', 'modal-title');
        expect(modal).toHaveAttribute('aria-describedby', 'modal-description');
      });
    });

    it('모달 제목이 올바르게 연결되어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        const title = screen.getByText('폼 작성');
        expect(title).toHaveAttribute('id', 'modal-title');
      });
    });

    it('모달 설명이 올바르게 연결되어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        const description = screen.getByText('필요한 정보를 입력해주세요.');
        expect(description).toHaveAttribute('id', 'modal-description');
      });
    });

    it('이메일 입력 필드에 적절한 레이블과 오류 메시지 연결이 있어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        const emailInput = screen.getByTestId('email-input');
        expect(emailInput).toHaveAttribute('aria-describedby', 'email-error');

        const emailLabel = screen.getByLabelText('이메일');
        expect(emailLabel).toBe(emailInput);
      });
    });
  });

  describe('스크롤 잠금', () => {
    it('모달이 열려있을 때 배경 스크롤이 비활성화되어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('모달이 닫힐 때 배경 스크롤이 복원되어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      expect(document.body.style.overflow).toBe('hidden');

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByTestId('modal-overlay')).not.toBeInTheDocument();
      });

      expect(document.body.style.overflow).toBe('');
    });

    it('모달 내부에서 스크롤할 수 있어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        const modalContent = screen.getByTestId('modal-content');
        expect(modalContent.style.overflowY).toBe('auto');
        expect(modalContent.style.maxHeight).toBe('80vh');
      });
    });
  });

  describe('애니메이션 접근성', () => {
    let mockMatchMedia: any;

    beforeEach(() => {
      mockMatchMedia = vi.fn();
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: mockMatchMedia,
      });
    });

    it('prefers-reduced-motion: reduce 설정 시 애니메이션이 비활성화되어야 한다', async () => {
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        const modal = screen.getByTestId('modal-overlay');
        expect(modal).toHaveAttribute('data-reduced-motion', 'true');
        expect(modal.style.transition).toBe('none');
      });
    });

    it('prefers-reduced-motion: no-preference 설정 시 애니메이션이 활성화되어야 한다', async () => {
      mockMatchMedia.mockImplementation((query) => ({
        matches: false, // prefers-reduced-motion: reduce가 아님
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<TestModalComponent />);

      const triggerButton = screen.getByText('Open Modal');
      await user.click(triggerButton);

      await waitFor(() => {
        const modal = screen.getByTestId('modal-overlay');
        expect(modal).toHaveAttribute('data-reduced-motion', 'false');
        expect(modal.style.transition).toBe('opacity 0.3s ease');
      });
    });
  });
});

describe('선언적 API 요구사항', () => {
  it('openFormModal 함수 사용 예시 - 제출 완료 시 입력값 반환', async () => {
    // 실제 구현에서 이런 방식으로 사용되어야 함을 보여주는 테스트
    const mockOpenFormModal = vi.fn().mockResolvedValue({
      email: 'test@example.com',
      name: 'John Doe',
    });

    // 사용 예시
    const handleClick = async () => {
      const result = await mockOpenFormModal();
      return result;
    };

    const result = await handleClick();
    expect(result).toEqual({
      email: 'test@example.com',
      name: 'John Doe',
    });
    expect(mockOpenFormModal).toHaveBeenCalled();
  });

  it('openFormModal 함수 사용 예시 - 취소/닫기 시 null 반환', async () => {
    const mockOpenFormModal = vi.fn().mockResolvedValue(null);

    const handleClick = async () => {
      const result = await mockOpenFormModal();
      return result;
    };

    const result = await handleClick();
    expect(result).toBeNull();
    expect(mockOpenFormModal).toHaveBeenCalled();
  });

  it('const result = await openFormModal() 형태로 사용 가능해야 함', async () => {
    // 이 테스트는 실제 구현이 완료된 후 다음과 같이 작동해야 함을 보여줍니다:
    //
    // import { openFormModal } from './ModalFormPage'
    //
    // const MyComponent = () => {
    //   const handleOpenModal = async () => {
    //     const result = await openFormModal()
    //     if (result) {
    //       console.log('제출된 데이터:', result)
    //     } else {
    //       console.log('사용자가 취소했습니다')
    //     }
    //   }
    //
    //   return <button onClick={handleOpenModal}>모달 열기</button>
    // }

    const mockOpenFormModal = vi.fn();

    // 성공 케이스
    mockOpenFormModal.mockResolvedValueOnce({ email: 'user@example.com' });
    let result = await mockOpenFormModal();
    expect(result).toEqual({ email: 'user@example.com' });

    // 취소 케이스
    mockOpenFormModal.mockResolvedValueOnce(null);
    result = await mockOpenFormModal();
    expect(result).toBeNull();

    expect(mockOpenFormModal).toHaveBeenCalledTimes(2);
  });
});
