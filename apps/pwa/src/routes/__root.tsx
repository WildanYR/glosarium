import { TanStackDevtools } from '@tanstack/react-devtools'
import { createRootRoute, Outlet, redirect } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { useEffect } from 'react'
import { toast, Toaster } from 'sonner'
import { useShallow } from 'zustand/react/shallow'
import { shouldShowInstallTutorial } from '../services/pwa'
import { useGlosariumRepository } from '../states/glosarium-repository.state'

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    const glosariumRepository = useGlosariumRepository.getState()

    if (!glosariumRepository.isInitialized && glosariumRepository.offlineSupport && location.pathname !== '/initial-load' && location.pathname !== '/tutorial-install') {
      throw redirect({ to: '/initial-load' })
    }

    const isShouldShowInstallTutorial = shouldShowInstallTutorial()
    const hasOpenInstallTutorial = sessionStorage.getItem('has-open-install-tutorial') === 'true'
    if (glosariumRepository.isInitialized && glosariumRepository.offlineSupport && isShouldShowInstallTutorial && !hasOpenInstallTutorial && location.pathname !== '/tutorial-install') {
      throw redirect({ to: '/tutorial-install' })
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { offlineSupport, syncGlosariumDate } = useGlosariumRepository(useShallow(state => ({
    offlineSupport: state.offlineSupport,
    syncGlosariumDate: state.syncGlosariumDate,
  })))

  useEffect(() => {
    if (!offlineSupport) {
      toast.warning('Browser tidak mendukung offline mode', {
        description: 'Versi browser Anda tidak support OPFS. update browser terbaru. Beralih ke online mode',
        duration: 8000,
      })
    }
    else {
      // sync
      syncGlosariumDate()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <div className="flex justify-center items-start bg-gray-100">
        <div className="flex-1 flex flex-col w-full max-w-md shadow-lg min-h-screen space-y-2">
          <Outlet />
        </div>
      </div>
      <Toaster position="top-center" richColors />
      <TanStackDevtools
        config={{
          position: 'bottom-right',
        }}
        plugins={[
          {
            name: 'Tanstack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
    </>
  )
}
