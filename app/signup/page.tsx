// app/signup/page.tsx
// 회원가입 페이지 - 이메일/비밀번호 회원가입 UI를 제공
// 사용자가 AI 메모장 서비스에 새로운 계정을 생성할 수 있도록 함
// 관련 파일: lib/auth/signup.ts, components/ui/form.tsx, app/login/page.tsx

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import Link from 'next/link'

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
import { signUpAction } from '@/lib/auth/signup'

// 폼 스키마 정의 - 이메일 형식 및 비밀번호 강도 검증
const signUpSchema = z
    .object({
        email: z
            .string()
            .min(1, '이메일을 입력해주세요')
            .email('올바른 이메일 형식을 입력해주세요'),
        password: z
            .string()
            .min(8, '비밀번호는 최소 8자리여야 합니다')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                '비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다'
            ),
        confirmPassword: z.string().min(1, '비밀번호 확인을 입력해주세요')
    })
    .refine(data => data.password === data.confirmPassword, {
        message: '비밀번호가 일치하지 않습니다',
        path: ['confirmPassword']
    })

type SignUpFormValues = z.infer<typeof signUpSchema>

export default function SignUpPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const router = useRouter()

    const form = useForm<SignUpFormValues>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            email: '',
            password: '',
            confirmPassword: ''
        }
    })

    const onSubmit = async (values: SignUpFormValues) => {
        setIsLoading(true)
        setError(null)

        try {
            const result = await signUpAction(values.email, values.password)

            if (result.error) {
                setError(result.error)
            } else {
                setSuccess(true)
                // 성공 시 잠시 후 온보딩 페이지로 리다이렉트
                setTimeout(() => {
                    router.push('/onboarding')
                }, 2000)
            }
        } catch {
            setError('회원가입 중 오류가 발생했습니다. 다시 시도해주세요.')
        } finally {
            setIsLoading(false)
        }
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="text-center text-green-600">
                            회원가입 완료!
                        </CardTitle>
                        <CardDescription className="text-center">
                            이메일로 인증 링크를 발송했습니다. 이메일을
                            확인해주세요.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl text-center">
                        AI 메모장 회원가입
                    </CardTitle>
                    <CardDescription className="text-center">
                        이메일과 비밀번호로 새 계정을 만드세요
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
                                                placeholder="8자리 이상, 대소문자와 숫자 포함"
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
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>비밀번호 확인</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder="비밀번호를 다시 입력하세요"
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
                                {isLoading ? '처리 중...' : '회원가입'}
                            </Button>
                        </form>
                    </Form>

                    <div className="mt-6 text-center text-sm">
                        이미 계정이 있으신가요?{' '}
                        <Link
                            href="/login"
                            className="text-blue-600 hover:text-blue-500"
                        >
                            로그인하기
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
