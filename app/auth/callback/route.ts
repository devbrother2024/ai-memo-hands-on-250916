// app/auth/callback/route.ts
// Supabase 인증 콜백 핸들러 - 이메일 인증 후 리다이렉트 처리
// 이메일 인증 링크 클릭 시 사용자를 적절한 페이지로 안내
// 관련 파일: lib/auth/signup.ts, app/dashboard/page.tsx, lib/auth/supabase.ts

import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    const next = searchParams.get('next') ?? '/dashboard'

    if (code) {
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        try {
            const { error } = await supabase.auth.exchangeCodeForSession(code)

            if (!error) {
                // 인증 성공 시 대시보드로 리다이렉트
                return NextResponse.redirect(`${origin}${next}`)
            }
        } catch (error) {
            console.error('Auth callback error:', error)
        }
    }

    // 인증 실패 시 로그인 페이지로 리다이렉트
    return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}
