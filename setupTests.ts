// setupTests.ts
// Jest 테스트 설정 파일 - 테스트 환경 초기화 및 공통 설정
// React Testing Library와 Jest DOM 매처 설정
// 관련 파일: jest.config.js, __tests__/*.test.tsx

import '@testing-library/jest-dom'
import { jest } from '@jest/globals'

// Supabase 모킹을 위한 전역 설정
global.fetch = jest.fn(() =>
    Promise.resolve({
        ok: true,
        json: () => Promise.resolve({})
    } as Response)
) as typeof fetch

// Next.js router 모킹
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
        back: jest.fn(),
        forward: jest.fn(),
        refresh: jest.fn(),
        replace: jest.fn(),
        prefetch: jest.fn()
    }),
    useSearchParams: () => ({
        get: jest.fn()
    }),
    usePathname: () => '/test-path'
}))

// Supabase 클라이언트 모킹
jest.mock('@supabase/supabase-js', () => ({
    createClient: jest.fn(() => ({
        auth: {
            signUp: jest.fn(),
            signIn: jest.fn(),
            signOut: jest.fn(),
            getUser: jest.fn(),
            getSession: jest.fn(),
            onAuthStateChange: jest.fn(),
            exchangeCodeForSession: jest.fn()
        }
    }))
}))
