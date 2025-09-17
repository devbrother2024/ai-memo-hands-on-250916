// app/login/page.tsx
// 로그인 페이지 - 기존 사용자 로그인 UI (회원가입 페이지와 연결)
// 회원가입 페이지에서 "이미 계정이 있으신가요?" 링크 대상
// 관련 파일: app/signup/page.tsx, lib/auth/signin.ts, app/dashboard/page.tsx

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'

import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from '@/components/ui/card'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { signInAction } from '@/lib/auth/signin'

// 폼 스키마 정의 - 이메일 형식 및 필수 필드 검증
const signInSchema = z.object({
    email: z
        .string()
        .min(1, '이메일을 입력해주세요')
        .email('올바른 이메일 형식을 입력해주세요'),
    password: z.string().min(1, '비밀번호를 입력해주세요')
})

type SignInFormValues = z.infer<typeof signInSchema>

// Supabase 클라이언트 생성 (클라이언트 사이드용)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const form = useForm<SignInFormValues>({
        resolver: zodResolver(signInSchema),
        defaultValues: {
            email: '',
            password: ''
        }
    })

    // 이미 로그인된 사용자 체크 및 리다이렉트
    useEffect(() => {
        const checkSession = async () => {
            const {
                data: { session }
            } = await supabase.auth.getSession()

            if (session) {
                router.push('/dashboard')
            }
        }

        checkSession()
    }, [router])

    const onSubmit = async (values: SignInFormValues) => {
        setIsLoading(true)
        setError(null)

        try {
            const result = await signInAction(values.email, values.password)

            if (result.error) {
                setError(result.error)
            } else {
                // 성공 시 대시보드로 리다이렉트
                router.push('/dashboard')
            }
        } catch {
            setError('로그인 중 오류가 발생했습니다. 다시 시도해주세요.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl text-center">
                        AI 메모장 로그인
                    </CardTitle>
                    <CardDescription className="text-center">
                        계정에 로그인하여 메모를 관리하세요
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="space-y-4"
                        >
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>이메일</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="email"
                                                placeholder="your@email.com"
                                                disabled={isLoading}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>비밀번호</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder="비밀번호를 입력하세요"
                                                disabled={isLoading}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {error && (
                                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                                    {error}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={isLoading}
                            >
                                {isLoading ? '처리 중...' : '로그인'}
                            </Button>
                        </form>
                    </Form>

                    <div className="mt-6 text-center text-sm">
                        아직 계정이 없으신가요?{' '}
                        <Link
                            href="/signup"
                            className="text-blue-600 hover:text-blue-500"
                        >
                            회원가입하기
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
