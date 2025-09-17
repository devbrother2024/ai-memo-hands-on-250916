// __tests__/signup-integration.test.tsx
// 회원가입 플로우 통합 테스트
// 회원가입 성공/실패 시나리오와 리다이렉트 동작 테스트
// 관련 파일: app/signup/page.tsx, lib/auth/signup.ts, app/onboarding/page.tsx

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { jest } from '@jest/globals'
import SignUpPage from '@/app/signup/page'
import { signUpAction } from '@/lib/auth/signup'
import type { UserEvent } from '@testing-library/user-event'

// 모킹
jest.mock('@/lib/auth/signup', () => ({
    signUpAction: jest.fn()
}))

const mockSignUpAction = jest.mocked(signUpAction)

const mockPush = jest.fn()
jest.mocked(useRouter).mockReturnValue({
    push: mockPush,
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn()
})

describe('회원가입 플로우 통합 테스트', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    const fillValidForm = async (user: UserEvent) => {
        const emailInput = screen.getByLabelText('이메일')
        const passwordInput = screen.getByLabelText('비밀번호')
        const confirmPasswordInput = screen.getByLabelText('비밀번호 확인')

        await user.type(emailInput, 'test@example.com')
        await user.type(passwordInput, 'Password123')
        await user.type(confirmPasswordInput, 'Password123')
    }

    it('회원가입 성공 시 성공 메시지를 표시하고 온보딩 페이지로 리다이렉트한다', async () => {
        mockSignUpAction.mockResolvedValue({ success: true })

        const user = userEvent.setup()
        render(<SignUpPage />)

        await fillValidForm(user)
        const submitButton = screen.getByRole('button', { name: '회원가입' })
        await user.click(submitButton)

        // 성공 메시지 확인
        await waitFor(() => {
            expect(screen.getByText('회원가입 완료!')).toBeInTheDocument()
            expect(
                screen.getByText(
                    '이메일로 인증 링크를 발송했습니다. 이메일을 확인해주세요.'
                )
            ).toBeInTheDocument()
        })

        // 2초 후 리다이렉트 확인 (setTimeout 모킹 필요)
        jest.useFakeTimers()
        jest.advanceTimersByTime(2000)

        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith('/onboarding')
        })

        jest.useRealTimers()
    })

    it('중복 이메일 에러 시 사용자 친화적 메시지를 표시한다', async () => {
        mockSignUpAction.mockResolvedValue({
            success: false,
            error: '이미 등록된 이메일입니다. 로그인을 시도해보세요.'
        })

        const user = userEvent.setup()
        render(<SignUpPage />)

        await fillValidForm(user)
        const submitButton = screen.getByRole('button', { name: '회원가입' })
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByText(
                    '이미 등록된 이메일입니다. 로그인을 시도해보세요.'
                )
            ).toBeInTheDocument()
        })

        // 리다이렉트되지 않는지 확인
        expect(mockPush).not.toHaveBeenCalled()
    })

    it('서버 에러 시 적절한 에러 메시지를 표시한다', async () => {
        mockSignUpAction.mockResolvedValue({
            success: false,
            error: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
        })

        const user = userEvent.setup()
        render(<SignUpPage />)

        await fillValidForm(user)
        const submitButton = screen.getByRole('button', { name: '회원가입' })
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByText(
                    '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
                )
            ).toBeInTheDocument()
        })
    })

    it('네트워크 에러 시 기본 에러 메시지를 표시한다', async () => {
        mockSignUpAction.mockRejectedValue(new Error('Network error'))

        const user = userEvent.setup()
        render(<SignUpPage />)

        await fillValidForm(user)
        const submitButton = screen.getByRole('button', { name: '회원가입' })
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByText(
                    '회원가입 중 오류가 발생했습니다. 다시 시도해주세요.'
                )
            ).toBeInTheDocument()
        })
    })

    it('로그인 페이지로의 링크가 올바르게 작동한다', () => {
        render(<SignUpPage />)

        const loginLink = screen.getByRole('link', { name: '로그인하기' })
        expect(loginLink).toHaveAttribute('href', '/login')
    })

    it('페이지 초기 로드 시 올바른 UI 요소들이 표시된다', () => {
        render(<SignUpPage />)

        expect(
            screen.getByRole('heading', { name: 'AI 메모장 회원가입' })
        ).toBeInTheDocument()
        expect(screen.getByLabelText('이메일')).toBeInTheDocument()
        expect(screen.getByLabelText('비밀번호')).toBeInTheDocument()
        expect(screen.getByLabelText('비밀번호 확인')).toBeInTheDocument()
        expect(
            screen.getByRole('button', { name: '회원가입' })
        ).toBeInTheDocument()
        expect(
            screen.getByText('이메일과 비밀번호로 새 계정을 만드세요')
        ).toBeInTheDocument()
    })
})
