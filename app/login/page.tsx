// app/login/page.tsx
// 로그인 페이지 - 기존 사용자 로그인 UI (회원가입 페이지와 연결)
// 회원가입 페이지에서 "이미 계정이 있으신가요?" 링크 대상
// 관련 파일: app/signup/page.tsx, lib/auth/signin.ts, app/dashboard/page.tsx

'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">AI 메모장 로그인</CardTitle>
          <CardDescription className="text-center">
            계정에 로그인하여 메모를 관리하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div>
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
              />
            </div>
            
            <div>
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="비밀번호를 입력하세요"
              />
            </div>
            
            <Button type="submit" className="w-full">
              로그인
            </Button>
          </form>
          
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
