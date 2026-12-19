import { lazy, Suspense } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'

import { Layout } from '@/components/Layout'
import { GuestRoute, ProtectedRoute } from '@/components/ProtectedRoute'
import { Toaster } from '@/components/ui/sonner'
import { WarmupBanner } from '@/components/WarmupBanner'

const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((module) => ({ default: module.LoginPage })),
)
const SignupPage = lazy(() =>
  import('@/pages/SignupPage').then((module) => ({ default: module.SignupPage })),
)
const CharacterListPage = lazy(() =>
  import('@/pages/CharacterListPage').then((module) => ({
    default: module.CharacterListPage,
  })),
)
const CharacterCreatePage = lazy(() =>
  import('@/pages/CharacterCreatePage').then((module) => ({
    default: module.CharacterCreatePage,
  })),
)
const CharacterDetailPage = lazy(() =>
  import('@/pages/CharacterDetailPage').then((module) => ({
    default: module.CharacterDetailPage,
  })),
)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
})

function PageFallback() {
  return (
    <div className="flex min-h-[60svh] flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="size-6 animate-spin text-primary" />
      <p className="text-sm">페이지를 불러오는 중...</p>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route index element={<CharacterListPage />} />
                <Route path="characters/new" element={<CharacterCreatePage />} />
                <Route path="characters/:id" element={<CharacterDetailPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>

      <Toaster position="top-center" closeButton />
      <WarmupBanner />
    </QueryClientProvider>
  )
}
