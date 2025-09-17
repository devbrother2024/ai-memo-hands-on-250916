// app/onboarding/page.tsx
// 온보딩 페이지 - 회원가입 완료 후 사용자 환영 및 다음 단계 안내
// 새로운 사용자에게 서비스 소개와 시작 방법을 제공
// 관련 파일: app/signup/page.tsx, app/dashboard/page.tsx, lib/auth/client.ts

'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from '@/components/ui/card'

export default function OnboardingPage() {
    const [isLoading, setIsLoading] = useState(true)
    const router = useRouter()

    useEffect(() => {
        // 페이지 로드 후 로딩 상태 해제
        const timer = setTimeout(() => {
            setIsLoading(false)
        }, 1000)

        return () => clearTimeout(timer)
    }, [])

    const handleGetStarted = () => {
        router.push('/dashboard')
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">로딩 중...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-4xl mx-auto px-4 py-12">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        AI 메모장에 오신 것을 환영합니다! 🎉
                    </h1>
                    <p className="text-xl text-gray-600">
                        이제 AI의 도움으로 더 스마트하게 메모를 관리해보세요
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6 mb-12">
                    <Card className="text-center">
                        <CardHeader>
                            <div className="text-4xl mb-2">📝</div>
                            <CardTitle>메모 작성</CardTitle>
                            <CardDescription>
                                텍스트나 음성으로 간편하게 메모를 작성하세요
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="text-center">
                        <CardHeader>
                            <div className="text-4xl mb-2">🤖</div>
                            <CardTitle>AI 요약</CardTitle>
                            <CardDescription>
                                AI가 자동으로 메모를 요약하고 태그를 생성합니다
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="text-center">
                        <CardHeader>
                            <div className="text-4xl mb-2">🔍</div>
                            <CardTitle>스마트 검색</CardTitle>
                            <CardDescription>
                                키워드나 의미로 원하는 메모를 빠르게 찾아보세요
                            </CardDescription>
                        </CardHeader>
                    </Card>
                </div>

                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-center">
                            시작할 준비가 되셨나요?
                        </CardTitle>
                        <CardDescription className="text-center">
                            첫 번째 메모를 작성하고 AI 메모장의 강력한 기능을
                            경험해보세요
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Button
                            onClick={handleGetStarted}
                            className="w-full"
                            size="lg"
                        >
                            메모 작성 시작하기
                        </Button>

                        <div className="text-center">
                            <Link
                                href="/login"
                                className="text-sm text-gray-600 hover:text-gray-500"
                            >
                                나중에 시작하기
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                <div className="mt-12 text-center text-sm text-gray-500">
                    <p>
                        궁금한 점이 있으시면 언제든지 고객지원팀에 문의해주세요
                    </p>
                </div>
            </div>
        </div>
    )
}
