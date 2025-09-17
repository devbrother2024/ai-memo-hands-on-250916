// __tests__/signin-integration.test.tsx
// 로그인 플로우 통합 테스트 및 리다이렉트 로직 테스트
// 전체 로그인 과정과 성공/실패 시나리오를 검증함
// 관련 파일: app/login/page.tsx, lib/auth/signin.ts

import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { jest } from '@jest/globals'
import { createClient } from '@supabase/supabase-js'
import LoginPage from '@/app/login/page'
import type { SupabaseClient } from '@supabase/supabase-js'

// Next.js router mock
jest.mock('next/navigation', () => ({
    useRouter: jest.fn()
}))

// Supabase mock
const mockGetSession = jest.fn()
jest.mock('@supabase/supabase-js')

// Mock implementation after import
const mockCreateClient = jest.mocked(createClient)
mockCreateClient.mockReturnValue({
    auth: {
        getSession: mockGetSession
    }
} as unknown as SupabaseClient)

// 로그인 액션 mock
jest.mock('@/lib/auth/signin', () => ({
    signInAction: jest.fn()
}))

const mockPush = jest.fn()

beforeEach(() => {
    ;(useRouter as jest.Mock).mockReturnValue({
        push: mockPush
    })
    mockGetSession.mockResolvedValue({ data: { session: null } })
    jest.clearAllMocks()
})

describe('로그인 플로우 통합 테스트', () => {
    test('성공적인 로그인 시 대시보드로 리다이렉트된다', async () => {
        const signInActionMock =
            jest.requireMock('@/lib/auth/signin').signInAction
        signInActionMock.mockResolvedValue({
            success: true,
            data: { user: { id: '123' }, session: { access_token: 'token' } }
        })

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

        // 로그인 액션 호출 확인
        await waitFor(() => {
            expect(signInActionMock).toHaveBeenCalledWith(
                'test@example.com',
                'password123'
            )
        })

        // 대시보드로 리다이렉트 확인
        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith('/dashboard')
        })
    })

    test('로그인 실패 시 에러 메시지가 표시된다', async () => {
        const signInActionMock =
            jest.requireMock('@/lib/auth/signin').signInAction
        signInActionMock.mockResolvedValue({
            success: false,
            error: '이메일 또는 비밀번호가 올바르지 않습니다.'
        })

        const user = userEvent.setup()
        render(<LoginPage />)

        // 폼 데이터 입력
        const emailInput = screen.getByLabelText('이메일')
        const passwordInput = screen.getByLabelText('비밀번호')
        await user.type(emailInput, 'test@example.com')
        await user.type(passwordInput, 'wrongpassword')

        // 폼 제출
        const loginButton = screen.getByRole('button', { name: '로그인' })
        await user.click(loginButton)

        // 에러 메시지 표시 확인
        await waitFor(() => {
            expect(
                screen.getByText('이메일 또는 비밀번호가 올바르지 않습니다.')
            ).toBeInTheDocument()
        })

        // 리다이렉트되지 않았는지 확인
        expect(mockPush).not.toHaveBeenCalled()
    })

    test('이미 로그인된 사용자는 대시보드로 자동 리다이렉트된다', async () => {
        // 기존 세션이 있는 상태로 mock 설정
        mockGetSession.mockResolvedValue({
            data: { session: { access_token: 'token', user: { id: '123' } } }
        })

        render(<LoginPage />)

        // 자동 리다이렉트 확인
        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith('/dashboard')
        })
    })

    test('서버 에러 발생 시 일반적인 에러 메시지가 표시된다', async () => {
        const signInActionMock =
            jest.requireMock('@/lib/auth/signin').signInAction
        signInActionMock.mockRejectedValue(new Error('Network error'))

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

        // 일반적인 에러 메시지 표시 확인
        await waitFor(() => {
            expect(
                screen.getByText(
                    '로그인 중 오류가 발생했습니다. 다시 시도해주세요.'
                )
            ).toBeInTheDocument()
        })
    })

    test('로딩 상태가 올바르게 처리된다', async () => {
        const signInActionMock =
            jest.requireMock('@/lib/auth/signin').signInAction
        let resolvePromise: (value: unknown) => void
        const slowPromise = new Promise(resolve => {
            resolvePromise = resolve
        })
        signInActionMock.mockReturnValue(slowPromise)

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
        })

        // Promise 해결
        resolvePromise!({ success: true })

        // 로딩 상태 해제 확인
        await waitFor(() => {
            expect(screen.queryByText('처리 중...')).not.toBeInTheDocument()
            expect(screen.getByText('로그인')).toBeInTheDocument()
        })
    })
})
