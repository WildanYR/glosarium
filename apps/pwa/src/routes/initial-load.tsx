import { createFileRoute, redirect } from '@tanstack/react-router'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { useShallow } from 'zustand/react/shallow'
import { ProgressBar } from '../components/progress-bar'
import { shouldShowInstallTutorial } from '../services/pwa'
import { useGlosariumRepository } from '../states/glosarium-repository.state'

export const Route = createFileRoute('/initial-load')({
  beforeLoad: () => {
    const glosariumRepository = useGlosariumRepository.getState()

    if (glosariumRepository.isInitialized || !glosariumRepository.offlineSupport) {
      throw redirect({ to: '/' })
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { saveGlosariumProgress, saveAllGlosariumData, fallbackToOnlineMode } = useGlosariumRepository(useShallow(state => ({
    saveGlosariumProgress: state.saveGlosariumProgress,
    saveAllGlosariumData: state.saveAllGlosariumData,
    fallbackToOnlineMode: state.fallbackToOnlineMode,
  })))
  const navigate = Route.useNavigate()

  useEffect(() => {
    saveAllGlosariumData()
      .then(() => {
        // eslint-disable-next-line react-web-api/no-leaked-timeout
        setTimeout(() => {
          if (shouldShowInstallTutorial()) {
            navigate({ to: '/tutorial-install' })
          }
          else {
            navigate({ to: '/' })
          }
        }, 1000)
      })
      .catch((e) => {
        console.error('error init glosarium', e)
        toast.error('Gagal load offline mode', { description: 'Beralih ke online mode', duration: 5000 })
        fallbackToOnlineMode()
        navigate({ to: '/' })
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex-1 flex flex-col gap-4 p-5 justify-center items-center">
      <img src="/logo.svg" className="size-16" />
      <h1 className="text-xl font-bold">Memuat Glosarium</h1>
      <ProgressBar progress={saveGlosariumProgress} />
      <p className="text-gray-700">
        {saveGlosariumProgress}
        %
      </p>
    </div>
  )
}
