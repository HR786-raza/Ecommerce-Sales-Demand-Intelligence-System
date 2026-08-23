import React, { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { router } from './router'
import { useThemeStore } from './store/themeStore'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
})

export const App: React.FC = () => {
  const { theme } = useThemeStore()

  // Sync active theme with HTML root attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'text-xs font-sans font-medium',
          style: {
            background: theme === 'dark' ? '#121828' : '#FFFFFF',
            color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
            border: `1px solid ${
              theme === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.10)'
            }`,
            borderRadius: '12px',
            boxShadow:
              theme === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.6)'
                : '0 8px 24px rgba(15,23,42,0.08)',
          },
        }}
      />
    </QueryClientProvider>
  )
}

export default App
