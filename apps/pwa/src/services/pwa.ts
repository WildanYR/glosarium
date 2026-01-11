import { HIDE_INSTALL_TUTORIAL } from '../constants/local-storage-name-const'

export function isPwaInstalled(): boolean {
  // 1. Cek standar modern (display-mode: standalone)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches

  // 2. Cek standar iOS Safari lama (navigator.standalone)
  const isIOSStandalone = (window.navigator as any).standalone === true

  // 3. Cek Android (kadang terdeteksi lewat referrer)
  const isAndroidStandalone = document.referrer.includes('android-app://')

  return isStandalone || isIOSStandalone || isAndroidStandalone
}

export function shouldShowInstallTutorial(): boolean {
  // Jika sudah terinstall, jangan tampilkan tutorial
  if (isPwaInstalled())
    return false

  // Cek apakah user pernah mencentang "Jangan tampilkan lagi"
  const userPref = localStorage.getItem(HIDE_INSTALL_TUTORIAL)
  if (userPref === 'true')
    return false

  // Jika belum install DAN belum pernah skip, tampilkan
  return true
}
