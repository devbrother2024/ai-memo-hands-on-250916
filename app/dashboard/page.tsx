// app/dashboard/page.tsx
// 메인 대시보드 페이지 - 로그인된 사용자의 메모 관리 영역
// 온보딩 완료 후 사용자가 메모를 작성하고 관리하는 메인 페이지
// 관련 파일: app/onboarding/page.tsx, app/auth/callback/route.ts, lib/auth/client.ts

'use client'

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function DashboardPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        AI 메모장 대시보드
                    </h1>
                    <p className="text-gray-600 mt-2">
                        메모를 작성하고 AI의 도움을 받아보세요
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>새 메모 작성</CardTitle>
                            <CardDescription>
                                텍스트 또는 음성으로 새로운 메모를 작성하세요
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full">메모 작성하기</Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>최근 메모</CardTitle>
                            <CardDescription>
                                최근에 작성한 메모들을 확인하세요
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full">
                                메모 보기
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>AI 요약</CardTitle>
                            <CardDescription>
                                AI가 생성한 요약과 태그를 확인하세요
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full">
                                요약 보기
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-12 text-center">
                    <p className="text-gray-500">
                        아직 메모가 없습니다. 첫 번째 메모를 작성해보세요!
                    </p>
                </div>
            </div>
        </div>
    )
}
