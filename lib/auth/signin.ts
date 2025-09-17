// lib/auth/signin.ts
// 로그인 서버 액션 - Supabase Auth를 사용한 사용자 로그인
// 이메일/비밀번호 로그인 로직과 에러 핸들링을 담당
// 관련 파일: app/login/page.tsx, lib/auth/signup.ts

'use server'

import { createClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'

// Supabase 클라이언트 생성 (서버사이드용)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
        auth: {
            autoRefreshToken: true,
            persistSession: false
        }
    }
)

interface SignInResult {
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

    if (message.includes('Invalid login credentials')) {
        return '이메일 또는 비밀번호가 잘못되었습니다.'
    }

    if (message.includes('Email not confirmed')) {
        return '이메일 인증이 필요합니다. 메일함을 확인해주세요.'
    }

    if (message.includes('rate limit')) {
        return '너무 많은 로그인 시도가 발생했습니다. 잠시 후 다시 시도해주세요.'
    }

    if (message.includes('email')) {
        return '올바른 이메일 주소를 입력해주세요.'
    }

    return '로그인 중 오류가 발생했습니다. 다시 시도해주세요.'
}

export async function signInAction(
    email: string,
    password: string
): Promise<SignInResult> {
    try {
        // 입력 값 검증
        if (!email || !password) {
            return {
                success: false,
                error: '이메일과 비밀번호를 모두 입력해주세요.'
            }
        }

        // 이메일 형식 검증
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return {
                success: false,
                error: '올바른 이메일 형식을 입력해주세요.'
            }
        }

        // Supabase Auth signIn 호출
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        })

        if (error) {
            console.error('Supabase signIn error:', error)
            return {
                success: false,
                error: getErrorMessage(error)
            }
        }

        // 로그인 성공
        if (data.session) {
            redirect('/dashboard')
        }

        return {
            success: true,
            data: {
                user: data.user,
                session: data.session
            }
        }
    } catch (error) {
        console.error('SignIn action error:', error)
        return {
            success: false,
            error: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
        }
    }
}
