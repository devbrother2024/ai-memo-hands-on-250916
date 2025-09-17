// __tests__/signup-form-validation.test.tsx
// 회원가입 폼 유효성 검사 단위 테스트
// 이메일 형식, 비밀번호 강도, 비밀번호 확인 등 클라이언트 사이드 검증 테스트
// 관련 파일: app/signup/page.tsx, lib/auth/signup.ts

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { jest } from '@jest/globals'
import SignUpPage from '@/app/signup/page'
import { signUpAction } from '@/lib/auth/signup'

// 서버 액션 모킹
jest.mock('@/lib/auth/signup', () => ({
    signUpAction: jest.fn()
}))

const mockSignUpAction = jest.mocked(signUpAction)

describe('SignUpPage 폼 유효성 검사', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('빈 이메일 입력 시 에러 메시지를 표시한다', async () => {
        const user = userEvent.setup()
        render(<SignUpPage />)

        const emailInput = screen.getByLabelText('이메일')
        const submitButton = screen.getByRole('button', { name: '회원가입' })

        // 이메일 필드를 포커스한 후 빈 상태로 두고 제출
        await user.click(emailInput)
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByText('이메일을 입력해주세요')
            ).toBeInTheDocument()
        })
    })

    it('잘못된 이메일 형식 입력 시 에러 메시지를 표시한다', async () => {
        const user = userEvent.setup()
        render(<SignUpPage />)

        const emailInput = screen.getByLabelText('이메일')
        const submitButton = screen.getByRole('button', { name: '회원가입' })

        await user.type(emailInput, 'invalid-email')
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByText('올바른 이메일 형식을 입력해주세요')
            ).toBeInTheDocument()
        })
    })

    it('짧은 비밀번호 입력 시 에러 메시지를 표시한다', async () => {
        const user = userEvent.setup()
        render(<SignUpPage />)

        const emailInput = screen.getByLabelText('이메일')
        const passwordInput = screen.getByLabelText('비밀번호')
        const submitButton = screen.getByRole('button', { name: '회원가입' })

        await user.type(emailInput, 'test@example.com')
        await user.type(passwordInput, '123')
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByText('비밀번호는 최소 8자리여야 합니다')
            ).toBeInTheDocument()
        })
    })

    it('비밀번호 강도 요구사항을 충족하지 않을 때 에러 메시지를 표시한다', async () => {
        const user = userEvent.setup()
        render(<SignUpPage />)

        const emailInput = screen.getByLabelText('이메일')
        const passwordInput = screen.getByLabelText('비밀번호')
        const submitButton = screen.getByRole('button', { name: '회원가입' })

        await user.type(emailInput, 'test@example.com')
        await user.type(passwordInput, 'password') // 소문자만
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByText(
                    '비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다'
                )
            ).toBeInTheDocument()
        })
    })

    it('비밀번호와 비밀번호 확인이 일치하지 않을 때 에러 메시지를 표시한다', async () => {
        const user = userEvent.setup()
        render(<SignUpPage />)

        const emailInput = screen.getByLabelText('이메일')
        const passwordInput = screen.getByLabelText('비밀번호')
        const confirmPasswordInput = screen.getByLabelText('비밀번호 확인')
        const submitButton = screen.getByRole('button', { name: '회원가입' })

        await user.type(emailInput, 'test@example.com')
        await user.type(passwordInput, 'Password123')
        await user.type(confirmPasswordInput, 'DifferentPassword123')
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByText('비밀번호가 일치하지 않습니다')
            ).toBeInTheDocument()
        })
    })

    it('올바른 입력값으로 폼 제출이 가능하다', async () => {
        mockSignUpAction.mockResolvedValue({ success: true })

        const user = userEvent.setup()
        render(<SignUpPage />)

        const emailInput = screen.getByLabelText('이메일')
        const passwordInput = screen.getByLabelText('비밀번호')
        const confirmPasswordInput = screen.getByLabelText('비밀번호 확인')
        const submitButton = screen.getByRole('button', { name: '회원가입' })

        await user.type(emailInput, 'test@example.com')
        await user.type(passwordInput, 'Password123')
        await user.type(confirmPasswordInput, 'Password123')
        await user.click(submitButton)

        await waitFor(() => {
            expect(mockSignUpAction).toHaveBeenCalledWith(
                'test@example.com',
                'Password123'
            )
        })
    })

    it('로딩 중에는 제출 버튼이 비활성화된다', async () => {
        // Promise를 resolve하지 않아 로딩 상태 유지
        mockSignUpAction.mockImplementation(() => new Promise(() => {}))

        const user = userEvent.setup()
        render(<SignUpPage />)

        const emailInput = screen.getByLabelText('이메일')
        const passwordInput = screen.getByLabelText('비밀번호')
        const confirmPasswordInput = screen.getByLabelText('비밀번호 확인')
        const submitButton = screen.getByRole('button', { name: '회원가입' })

        await user.type(emailInput, 'test@example.com')
        await user.type(passwordInput, 'Password123')
        await user.type(confirmPasswordInput, 'Password123')
        await user.click(submitButton)

        await waitFor(() => {
            expect(
                screen.getByRole('button', { name: '처리 중...' })
            ).toBeDisabled()
        })
    })
})
