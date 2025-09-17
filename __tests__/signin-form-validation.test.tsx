// __tests__/signin-form-validation.test.tsx
// 로그인 폼 유효성 검사 단위 테스트
// 이메일 형식 및 필수 필드 검증 로직을 테스트함
// 관련 파일: app/login/page.tsx, lib/auth/signin.ts

import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { jest } from '@jest/globals'
import { createClient } from '@supabase/supabase-js'
import { signInAction } from '@/lib/auth/signin'
import LoginPage from '@/app/login/page'
import type { SupabaseClient } from '@supabase/supabase-js'

// Next.js router mock
jest.mock('next/navigation', () => ({
    useRouter: jest.fn()
}))

// Supabase mock
jest.mock('@supabase/supabase-js')

// Mock implementation after import
const mockCreateClient = jest.mocked(createClient)
mockCreateClient.mockReturnValue({
    auth: {
        getSession: jest.fn(() => Promise.resolve({ data: { session: null } }))
    }
} as unknown as SupabaseClient)

// 로그인 액션 mock
jest.mock('@/lib/auth/signin', () => ({
    signInAction: jest.fn()
}))

const mockSignInAction = jest.mocked(signInAction)

const mockPush = jest.fn()

beforeEach(() => {
    ;(useRouter as jest.Mock).mockReturnValue({
        push: mockPush
    })
    jest.clearAllMocks()
})

describe('로그인 폼 유효성 검사', () => {
    test('필수 필드가 비어있을 때 에러 메시지가 표시된다', async () => {
        const user = userEvent.setup()
        render(<LoginPage />)

        // 로그인 버튼 클릭
        const loginButton = screen.getByRole('button', { name: '로그인' })
        await user.click(loginButton)

        // 에러 메시지 확인
        await waitFor(() => {
            expect(
                screen.getByText('이메일을 입력해주세요')
            ).toBeInTheDocument()
            expect(
                screen.getByText('비밀번호를 입력해주세요')
            ).toBeInTheDocument()
        })
    })

    test('잘못된 이메일 형식일 때 에러 메시지가 표시된다', async () => {
        const user = userEvent.setup()
        render(<LoginPage />)

        // 잘못된 이메일 입력
        const emailInput = screen.getByLabelText('이메일')
        await user.type(emailInput, 'invalid-email')
        await user.clear(emailInput)
        await user.type(emailInput, 'invalid-email')

        // 폼 제출
        const loginButton = screen.getByRole('button', { name: '로그인' })
        await user.click(loginButton)

        // 에러 메시지 확인
        await waitFor(
            () => {
                expect(
                    screen.getByText('올바른 이메일 형식을 입력해주세요')
                ).toBeInTheDocument()
            },
            { timeout: 3000 }
        )
    })

    test('올바른 형식의 데이터를 입력하면 에러가 없다', async () => {
        const user = userEvent.setup()
        render(<LoginPage />)

        // 올바른 이메일 입력
        const emailInput = screen.getByLabelText('이메일')
        await user.type(emailInput, 'test@example.com')

        // 비밀번호 입력
        const passwordInput = screen.getByLabelText('비밀번호')
        await user.type(passwordInput, 'password123')

        // 포커스를 다른 곳으로 이동하여 검증 트리거
        await user.tab()

        // 에러 메시지가 없는지 확인
        await waitFor(() => {
            expect(
                screen.queryByText('이메일을 입력해주세요')
            ).not.toBeInTheDocument()
            expect(
                screen.queryByText('올바른 이메일 형식을 입력해주세요')
            ).not.toBeInTheDocument()
            expect(
                screen.queryByText('비밀번호를 입력해주세요')
            ).not.toBeInTheDocument()
        })
    })

    test('로딩 상태에서 폼 필드들이 비활성화된다', async () => {
        mockSignInAction.mockImplementation(
            () =>
                new Promise(resolve =>
                    setTimeout(() => resolve({ success: true }), 100)
                )
        )

        const user = userEvent.setup()
        render(<LoginPage />)

        // 폼 데이터 입력
        const emailInput = screen.getByLabelText('이메일')
        const passwordInput = screen.getByLabelText('비밀번호')
        await user.type(emailInput, 'test@example.com')
        await user.type(passwordInput, 'password123')

        // 폼 제출
        const loginButton = screen.getByRole('button', { name: '로그인' })
        await user.click(loginButton)

        // 로딩 상태 확인
        await waitFor(() => {
            expect(screen.getByText('처리 중...')).toBeInTheDocument()
            expect(emailInput).toBeDisabled()
            expect(passwordInput).toBeDisabled()
            expect(loginButton).toBeDisabled()
        })
    })

    test('회원가입 링크가 올바르게 렌더링된다', () => {
        render(<LoginPage />)

        const signupLink = screen.getByRole('link', { name: '회원가입하기' })
        expect(signupLink).toBeInTheDocument()
        expect(signupLink).toHaveAttribute('href', '/signup')
    })
})
