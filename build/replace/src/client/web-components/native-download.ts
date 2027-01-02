import type { DownloadPlatform } from './native-file-save.ts'

export const downloads: DownloadPlatform = {
  id: 'ios',
  loadFileSharer: () => import('@capgo/capacitor-file-sharer')
}
