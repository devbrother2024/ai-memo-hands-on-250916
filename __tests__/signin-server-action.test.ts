// __tests__/signin-server-action.test.ts
// 로그인 서버 액션 단위 테스트
// Supabase Auth 연동 로직과 에러 핸들링을 검증함
// 관련 파일: lib/auth/signin.ts, app/login/page.tsx

import { signInAction } from '@/lib/auth/signin'
import { jest } from '@jest/globals'
import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

// Supabase mock
const mockSignInWithPassword = jest.fn()
jest.mock('@supabase/supabase-js')

// Mock implementation after import
const mockCreateClient = jest.mocked(createClient)
mockCreateClient.mockReturnValue({
    auth: {
        signInWithPassword: mockSignInWithPassword
    }
} as unknown as SupabaseClient)

// Console.error mock
const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

beforeEach(() => {
    jest.clearAllMocks()
    consoleSpy.mockClear()
})

afterAll(() => {
    consoleSpy.mockRestore()
})

describe('signInAction', () => {
    test('올바른 이메일과 비밀번호로 로그인 성공', async () => {
        const mockUser = { id: '123', email: 'test@example.com' }
        const mockSession = { access_token: 'token123' }

        mockSignInWithPassword.mockResolvedValue({
            data: { user: mockUser, session: mockSession },
            error: null
        })

        const result = await signInAction('test@example.com', 'password123')

        expect(result).toEqual({
            success: true,
            data: {
                user: mockUser,
                session: mockSession
            }
        })

        expect(mockSignInWithPassword).toHaveBeenCalledWith({
            email: 'test@example.com',
            password: 'password123'
        })
    })

    test('잘못된 자격 증명으로 로그인 실패', async () => {
        const mockError = {
            message: 'Invalid login credentials'
        }

        mockSignInWithPassword.mockResolvedValue({
            data: { user: null, session: null },
            error: mockError
        })

        const result = await signInAction('test@example.com', 'wrongpassword')

        expect(result).toEqual({
            success: false,
            error: '이메일 또는 비밀번호가 올바르지 않습니다.'
        })
    })

    test('이메일 인증이 안된 경우', async () => {
        const mockError = {
            message: 'Email not confirmed'
        }

        mockSignInWithPassword.mockResolvedValue({
            data: { user: null, session: null },
            error: mockError
        })

        const result = await signInAction('test@example.com', 'password123')

        expect(result).toEqual({
            success: false,
            error: '이메일 인증이 완료되지 않았습니다. 이메일을 확인해주세요.'
        })
    })

    test('빈 이메일로 로그인 시도', async () => {
        const result = await signInAction('', 'password123')

        expect(result).toEqual({
            success: false,
            error: '이메일과 비밀번호를 모두 입력해주세요.'
        })

        // Supabase가 호출되지 않았는지 확인
        expect(mockSignInWithPassword).not.toHaveBeenCalled()
    })

    test('빈 비밀번호로 로그인 시도', async () => {
        const result = await signInAction('test@example.com', '')

        expect(result).toEqual({
            success: false,
            error: '이메일과 비밀번호를 모두 입력해주세요.'
        })

        expect(mockSignInWithPassword).not.toHaveBeenCalled()
    })

    test('잘못된 이메일 형식으로 로그인 시도', async () => {
        const result = await signInAction('invalid-email', 'password123')

        expect(result).toEqual({
            success: false,
            error: '올바른 이메일 형식을 입력해주세요.'
        })

        expect(mockSignInWithPassword).not.toHaveBeenCalled()
    })

    test('너무 많은 요청 에러 처리', async () => {
        const mockError = {
            message: 'Too many requests'
        }

        mockSignInWithPassword.mockResolvedValue({
            data: { user: null, session: null },
            error: mockError
        })

        const result = await signInAction('test@example.com', 'password123')

        expect(result).toEqual({
            success: false,
            error: '너무 많은 로그인 시도가 발생했습니다. 잠시 후 다시 시도해주세요.'
        })
    })

    test('네트워크 에러 등 예외 상황 처리', async () => {
        mockSignInWithPassword.mockRejectedValue(new Error('Network error'))

        const result = await signInAction('test@example.com', 'password123')

        expect(result).toEqual({
            success: false,
            error: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
        })

        expect(consoleSpy).toHaveBeenCalledWith(
            'SignIn action error:',
            expect.any(Error)
        )
    })

    test('알 수 없는 Supabase 에러 처리', async () => {
        const mockError = {
            message: 'Unknown error from Supabase'
        }

        mockSignInWithPassword.mockResolvedValue({
            data: { user: null, session: null },
            error: mockError
        })

        const result = await signInAction('test@example.com', 'password123')

        expect(result).toEqual({
            success: false,
            error: '로그인 중 오류가 발생했습니다. 다시 시도해주세요.'
        })
    })
})
