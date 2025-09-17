// __tests__/signup-server-action.test.ts
// 회원가입 서버 액션 단위 테스트
// Supabase Auth 연동과 에러 핸들링 로직 테스트
// 관련 파일: lib/auth/signup.ts, app/signup/page.tsx

import { signUpAction } from '@/lib/auth/signup'
import { createClient } from '@supabase/supabase-js'
import { jest } from '@jest/globals'
import type { SupabaseClient } from '@supabase/supabase-js'

// Supabase 클라이언트 모킹
jest.mock('@supabase/supabase-js')
const mockCreateClient = jest.mocked(createClient)

interface MockAuth {
    signUp: jest.Mock
}

describe('signUpAction 서버 액션 테스트', () => {
    let mockAuth: MockAuth

    beforeEach(() => {
        jest.clearAllMocks()

        mockAuth = {
            signUp: jest.fn()
        }

        mockCreateClient.mockReturnValue({
            auth: mockAuth
        } as unknown as SupabaseClient)
    })

    describe('입력 값 검증', () => {
        it('빈 이메일 입력 시 에러를 반환한다', async () => {
            const result = await signUpAction('', 'Password123')

            expect(result).toEqual({
                success: false,
                error: '이메일과 비밀번호를 모두 입력해주세요.'
            })
        })

        it('빈 비밀번호 입력 시 에러를 반환한다', async () => {
            const result = await signUpAction('test@example.com', '')

            expect(result).toEqual({
                success: false,
                error: '이메일과 비밀번호를 모두 입력해주세요.'
            })
        })

        it('잘못된 이메일 형식 입력 시 에러를 반환한다', async () => {
            const result = await signUpAction('invalid-email', 'Password123')

            expect(result).toEqual({
                success: false,
                error: '올바른 이메일 형식을 입력해주세요.'
            })
        })

        it('짧은 비밀번호 입력 시 에러를 반환한다', async () => {
            const result = await signUpAction('test@example.com', '123')

            expect(result).toEqual({
                success: false,
                error: '비밀번호는 최소 8자리여야 합니다.'
            })
        })

        it('비밀번호 강도 요구사항을 충족하지 않을 때 에러를 반환한다', async () => {
            const result = await signUpAction('test@example.com', 'password')

            expect(result).toEqual({
                success: false,
                error: '비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다.'
            })
        })
    })

    describe('Supabase Auth 연동', () => {
        it('유효한 입력으로 회원가입 성공 시 성공 결과를 반환한다', async () => {
            const mockUser = { id: '123', email: 'test@example.com' }
            const mockSession = { access_token: 'token', user: mockUser }

            mockAuth.signUp.mockResolvedValue({
                data: { user: mockUser, session: mockSession },
                error: null
            })

            const result = await signUpAction('test@example.com', 'Password123')

            expect(result).toEqual({
                success: true,
                data: {
                    user: mockUser,
                    session: mockSession
                }
            })

            expect(mockAuth.signUp).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'Password123',
                options: {
                    emailRedirectTo: 'http://localhost:3000/auth/callback'
                }
            })
        })

        it('이미 등록된 이메일 에러를 사용자 친화적 메시지로 변환한다', async () => {
            mockAuth.signUp.mockResolvedValue({
                data: null,
                error: { message: 'User already registered' }
            })

            const result = await signUpAction('test@example.com', 'Password123')

            expect(result).toEqual({
                success: false,
                error: '이미 등록된 이메일입니다. 로그인을 시도해보세요.'
            })
        })

        it('이메일 관련 에러를 적절히 처리한다', async () => {
            mockAuth.signUp.mockResolvedValue({
                data: null,
                error: { message: 'Invalid email format' }
            })

            const result = await signUpAction('test@example.com', 'Password123')

            expect(result).toEqual({
                success: false,
                error: '올바른 이메일 주소를 입력해주세요.'
            })
        })

        it('비밀번호 관련 에러를 적절히 처리한다', async () => {
            mockAuth.signUp.mockResolvedValue({
                data: null,
                error: { message: 'Password too weak' }
            })

            const result = await signUpAction('test@example.com', 'Password123')

            expect(result).toEqual({
                success: false,
                error: '비밀번호가 요구사항을 충족하지 않습니다.'
            })
        })

        it('레이트 리밋 에러를 적절히 처리한다', async () => {
            mockAuth.signUp.mockResolvedValue({
                data: null,
                error: { message: 'Too many requests, rate limit exceeded' }
            })

            const result = await signUpAction('test@example.com', 'Password123')

            expect(result).toEqual({
                success: false,
                error: '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.'
            })
        })

        it('알 수 없는 에러를 기본 메시지로 처리한다', async () => {
            mockAuth.signUp.mockResolvedValue({
                data: null,
                error: { message: 'Unknown error occurred' }
            })

            const result = await signUpAction('test@example.com', 'Password123')

            expect(result).toEqual({
                success: false,
                error: '회원가입 중 오류가 발생했습니다. 다시 시도해주세요.'
            })
        })

        it('네트워크 에러 등 예외 상황을 처리한다', async () => {
            mockAuth.signUp.mockRejectedValue(new Error('Network error'))

            const result = await signUpAction('test@example.com', 'Password123')

            expect(result).toEqual({
                success: false,
                error: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
            })
        })
    })

    describe('환경 변수 사용', () => {
        it('NEXT_PUBLIC_SITE_URL이 설정되어 있을 때 해당 URL을 사용한다', async () => {
            const originalEnv = process.env.NEXT_PUBLIC_SITE_URL
            process.env.NEXT_PUBLIC_SITE_URL = 'https://example.com'

            const mockUser = { id: '123', email: 'test@example.com' }
            mockAuth.signUp.mockResolvedValue({
                data: { user: mockUser, session: null },
                error: null
            })

            await signUpAction('test@example.com', 'Password123')

            expect(mockAuth.signUp).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'Password123',
                options: {
                    emailRedirectTo: 'https://example.com/auth/callback'
                }
            })

            process.env.NEXT_PUBLIC_SITE_URL = originalEnv
        })
    })
})
