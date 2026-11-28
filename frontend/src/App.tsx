import { QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppShell } from '@/components/layout/app-shell'
import { ErrorBoundary } from '@/components/layout/error-boundary'
import { PageLoader } from '@/components/ui/spinner'
import { RequireAuth } from '@/features/auth/require-auth'
import { useMe } from '@/features/auth/hooks'
import { useThemeSync } from '@/hooks/use-theme-sync'
import { ScrollToTop } from '@/hooks/use-scroll-to-top'
import { queryClient } from '@/lib/query-client'
import { useThemeStore } from '@/store/theme'

const FeedPage = lazy(() =>
  import('@/pages/feed-page').then((module) => ({ default: module.FeedPage })),
)
const PostPage = lazy(() =>
  import('@/pages/post-page').then((module) => ({ default: module.PostPage })),
)
const PostEditorPage = lazy(() =>
  import('@/pages/post-editor-page').then((module) => ({
    default: module.PostEditorPage,
  })),
)
const AuthorsPage = lazy(() =>
  import('@/pages/authors-page').then((module) => ({
    default: module.AuthorsPage,
  })),
)
const UserPage = lazy(() =>
  import('@/pages/user-page').then((module) => ({ default: module.UserPage })),
)
const NotFoundPage = lazy(() =>
  import('@/pages/not-found-page').then((module) => ({
    default: module.NotFoundPage,
  })),
)
const LoginPage = lazy(() =>
  import('@/pages/login-page').then((module) => ({
    default: module.LoginPage,
  })),
)
const RegisterPage = lazy(() =>
  import('@/pages/register-page').then((module) => ({
    default: module.RegisterPage,
  })),
)

function AppContent() {
  useThemeSync()
  useMe()
  const theme = useThemeStore((state) => state.theme)

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<AppShell />}>
            <Route index element={<FeedPage />} />
            <Route
              path="posts/new"
              element={
                <RequireAuth>
                  <PostEditorPage />
                </RequireAuth>
              }
            />
            <Route path="posts/:postId" element={<PostPage />} />
            <Route
              path="posts/:postId/edit"
              element={
                <RequireAuth>
                  <PostEditorPage />
                </RequireAuth>
              }
            />
            <Route path="authors" element={<AuthorsPage />} />
            <Route path="authors/:userId" element={<UserPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
      <Toaster
        theme={theme}
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{ duration: 3500 }}
      />
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
