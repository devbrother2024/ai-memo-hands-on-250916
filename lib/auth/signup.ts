// lib/auth/signup.ts
// 회원가입 서버 액션 - Supabase Auth를 사용한 사용자 등록
// 이메일/비밀번호 회원가입 로직과 에러 핸들링을 담당
// 관련 파일: app/signup/page.tsx, lib/auth/supabase.ts, lib/auth/client.ts

'use server'

import { createClient } from '@supabase/supabase-js'

// Supabase 클라이언트 생성 (서버사이드용)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
        auth: {
            // 개발 환경에서는 이메일 확인 자동 승인
            autoRefreshToken: true,
            persistSession: false
        }
    }
)

interface SignUpResult {
    success: boolean
    error?: string
    data?: {
        user: unknown
        session: unknown
    }
}

// 사용자 친화적 에러 메시지 매핑
const getErrorMessage = (error: unknown): string => {
    const message =
        error && typeof error === 'object' && 'message' in error
            ? String((error as { message: unknown }).message)
            : ''

    if (message.includes('already registered')) {
        return '이미 등록된 이메일입니다. 로그인을 시도해보세요.'
    }

    if (message.includes('email')) {
        return '올바른 이메일 주소를 입력해주세요.'
    }

    if (message.includes('password')) {
        return '비밀번호가 요구사항을 충족하지 않습니다.'
    }

    if (message.includes('rate limit')) {
        return '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.'
    }

    return '회원가입 중 오류가 발생했습니다. 다시 시도해주세요.'
}

export async function signUpAction(
    email: string,
    password: string
): Promise<SignUpResult> {
    try {
        // 입력 값 검증
        if (!email || !password) {
            return {
                success: false,
                error: '이메일과 비밀번호를 모두 입력해주세요.'
            }
        }

        // 이메일 형식 재검증
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return {
                success: false,
                error: '올바른 이메일 형식을 입력해주세요.'
            }
        }

        // 비밀번호 강도 재검증
        if (password.length < 8) {
            return {
                success: false,
                error: '비밀번호는 최소 8자리여야 합니다.'
            }
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/
        if (!passwordRegex.test(password)) {
            return {
                success: false,
                error: '비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다.'
            }
        }

        // Supabase Auth signUp 호출
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${
                    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
                }/auth/callback`,
                // 개발 환경에서는 이메일 확인 없이 진행
                data: {
                    email_confirm: process.env.NODE_ENV === 'development'
                }
            }
        })

        if (error) {
            console.error('Supabase signUp error:', error)
            return {
                success: false,
                error: getErrorMessage(error)
            }
        }

        // 개발 환경에서 세션이 없으면 즉시 로그인 시도
        if (
            process.env.NODE_ENV === 'development' &&
            !data.session &&
            data.user
        ) {
            console.log(
                'Development mode: attempting auto sign-in after signup'
            )
            const { data: signInData, error: signInError } =
                await supabase.auth.signInWithPassword({
                    email,
                    password
                })

            if (!signInError && signInData.session) {
                return {
                    success: true,
                    data: {
                        user: signInData.user,
                        session: signInData.session
                    }
                }
            }
        }

        // 회원가입 성공
        return {
            success: true,
            data: {
                user: data.user,
                session: data.session
            }
        }
    } catch (error) {
        console.error('SignUp action error:', error)
        return {
            success: false,
            error: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
        }
    }
}
