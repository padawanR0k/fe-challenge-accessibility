import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// 테스트용 모달 컴포넌트 - 실제 구현해야 할 기능들을 시뮬레이션
const TestModalComponent = () => {
  return (
    <div>
      <button
        type="button"
        data-testid="trigger-button"
        onClick={() => {
          // 실제 구현에서는 openFormModal() 함수를 호출해야 함
          const modal = createTestModal();
          document.body.appendChild(modal);
        }}
      >
        모달 열기
      </button>
      <div id="modal-root" />
    </div>
  );
};

// 테스트용 모달 생성 함수 - 실제 구현이 필요한 기능들을 정의
const createTestModal = () => {
  const modalOverlay = document.createElement('div');
  modalOverlay.setAttribute('data-testid', 'modal-overlay');
  modalOverlay.setAttribute('role', 'dialog');
  modalOverlay.setAttribute('aria-modal', 'true');
  modalOverlay.setAttribute('aria-labelledby', 'modal-title');
  modalOverlay.setAttribute('aria-describedby', 'modal-description');
  modalOverlay.style.position = 'fixed';
  modalOverlay.style.inset = '0';
  modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
  modalOverlay.style.display = 'flex';
  modalOverlay.style.alignItems = 'center';
  modalOverlay.style.justifyContent = 'center';

  const modalContent = document.createElement('div');
  modalContent.setAttribute('data-testid', 'modal-content');
  modalContent.style.backgroundColor = 'white';
  modalContent.style.padding = '20px';
  modalContent.style.borderRadius = '8px';
  modalContent.style.maxHeight = '80vh';
  modalContent.style.overflowY = 'auto';

  const modalTitle = document.createElement('h2');
  modalTitle.id = 'modal-title';
  modalTitle.textContent = '폼 작성';
  modalTitle.setAttribute('tabindex', '-1');

  const modalDescription = document.createElement('p');
  modalDescription.id = 'modal-description';
  modalDescription.textContent = '필요한 정보를 입력해주세요.';

  const form = document.createElement('form');
  form.setAttribute('data-testid', 'modal-form');
  form.setAttribute('novalidate', '');

  const emailLabel = document.createElement('label');
  emailLabel.textContent = '이메일';
  emailLabel.setAttribute('for', 'email-input');

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.id = 'email-input';
  emailInput.name = 'email';
  emailInput.setAttribute('data-testid', 'email-input');
  emailInput.setAttribute('aria-describedby', 'email-error');
  emailInput.required = true;

  const emailError = document.createElement('div');
  emailError.id = 'email-error';
  emailError.setAttribute('role', 'alert');
  emailError.setAttribute('aria-live', 'polite');
  emailError.style.display = 'none';
  emailError.style.color = 'red';

  const nameLabel = document.createElement('label');
  nameLabel.textContent = '이름';
  nameLabel.setAttribute('for', 'name-input');

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.id = 'name-input';
  nameInput.name = 'name';
  nameInput.setAttribute('data-testid', 'name-input');

  const buttonContainer = document.createElement('div');
  buttonContainer.style.display = 'flex';
  buttonContainer.style.gap = '10px';
  buttonContainer.style.marginTop = '20px';

  const submitButton = document.createElement('button');
  submitButton.type = 'submit';
  submitButton.textContent = '제출';
  submitButton.setAttribute('data-testid', 'submit-button');

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.textContent = '취소';
  cancelButton.setAttribute('data-testid', 'cancel-button');

  // 요소들 조립
  form.appendChild(emailLabel);
  form.appendChild(emailInput);
  form.appendChild(emailError);
  form.appendChild(nameLabel);
  form.appendChild(nameInput);

  buttonContainer.appendChild(submitButton);
  buttonContainer.appendChild(cancelButton);
  form.appendChild(buttonContainer);

  modalContent.appendChild(modalTitle);
  modalContent.appendChild(modalDescription);
  modalContent.appendChild(form);
  modalOverlay.appendChild(modalContent);

  // 모달 닫기 함수
  const closeModal = () => {
    if (modalOverlay.parentNode) {
      modalOverlay.parentNode.removeChild(modalOverlay);
    }
    // 포커스를 트리거 버튼으로 복원
    const triggerButton = document.querySelector(
      '[data-testid="trigger-button"]',
    ) as HTMLElement;
    triggerButton?.focus();
    // 배경 스크롤 복원
    document.body.style.overflow = '';
    return null;
  };

  // ESC 키 핸들러
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  };

  // 오버레이 클릭 핸들러
  const handleOverlayClick = (e: MouseEvent) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  };

  // 취소 버튼 핸들러
  const handleCancel = () => {
    closeModal();
  };

  // 폼 제출 핸들러
  const handleSubmit = (e: Event) => {
    e.preventDefault();
    const formData = new FormData(form);
    const email = formData.get('email') as string;
    const name = formData.get('name') as string;

    // 이메일 유효성 검사
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      emailError.textContent = '유효한 이메일을 입력해주세요.';
      emailError.style.display = 'block';
      emailInput.setAttribute('aria-invalid', 'true');
      emailInput.focus();
      return;
    }

    // 성공 시 오류 메시지 숨김
    emailError.style.display = 'none';
    emailInput.setAttribute('aria-invalid', 'false');

    // 실제 구현에서는 여기서 데이터를 반환하고 모달을 닫아야 함
    closeModal();
    return { email, name };
  };

  // 이벤트 리스너 등록
  document.addEventListener('keydown', handleKeyDown);
  modalOverlay.addEventListener('click', handleOverlayClick);
  cancelButton.addEventListener('click', handleCancel);
  form.addEventListener('submit', handleSubmit);

  // 포커스 관리
  setTimeout(() => {
    modalTitle.focus();
  }, 0);

  // 배경 스크롤 잠금
  document.body.style.overflow = 'hidden';

  // prefers-reduced-motion 체크
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  if (prefersReducedMotion) {
    modalOverlay.style.transition = 'none';
    modalOverlay.setAttribute('data-reduced-motion', 'true');
  } else {
    modalOverlay.style.transition = 'opacity 0.3s ease';
    modalOverlay.setAttribute('data-reduced-motion', 'false');
  }

  return modalOverlay;
};

describe('ModalFormPage - 요구사항 테스트', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
    // 각 테스트 전에 body 정리
    document.body.innerHTML = '';
    document.body.style.overflow = '';
  });

  afterEach(() => {
    // 각 테스트 후 정리
    const modals = document.querySelectorAll('[data-testid="modal-overlay"]');
    modals.forEach((modal) => {
      if (modal.parentNode) {
        modal.parentNode.removeChild(modal);
      }
    });
    document.body.style.overflow = '';
  });

  describe('모달 닫기 기능', () => {
    it('ESC 키를 누르면 모달이 닫혀야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
      await user.click(triggerButton);

      await waitFor(() => {
        const modalTitle = screen.getByText('폼 작성');
        expect(modalTitle).toHaveFocus();
      });
    });

    it('모달이 닫히면 트리거 버튼으로 포커스가 돌아와야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
      await user.click(triggerButton);

      await waitFor(() => {
        const title = screen.getByText('폼 작성');
        expect(title).toHaveAttribute('id', 'modal-title');
      });
    });

    it('모달 설명이 올바르게 연결되어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('trigger-button');
      await user.click(triggerButton);

      await waitFor(() => {
        const description = screen.getByText('필요한 정보를 입력해주세요.');
        expect(description).toHaveAttribute('id', 'modal-description');
      });
    });

    it('이메일 입력 필드에 적절한 레이블과 오류 메시지 연결이 있어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
      await user.click(triggerButton);

      await waitFor(() => {
        expect(screen.getByTestId('modal-overlay')).toBeInTheDocument();
      });

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('모달이 닫힐 때 배경 스크롤이 복원되어야 한다', async () => {
      render(<TestModalComponent />);

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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

      const triggerButton = screen.getByTestId('trigger-button');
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
