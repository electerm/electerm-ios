import { cpSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// The native and web builds have separate Vite configs. Apply Electerm Web's
// viewer hooks once when installing the shared renderer, before either build.
// Always start from the published files so repeated installs are idempotent.
const changes = [
  ['bookmark-form/config/electerm-remote.js', ['desktopOnly: true', 'desktopOnly: false']],
  // An external invitation is invisible to the synchronous in-app cache.
  // The menu's Paste action reads the clipboard only when the user clicks.
  ['common/input-context-menu.jsx', [
    'disabled: !hasClipboard || isReadOnly',
    "disabled: isReadOnly || !(hasClipboard || (element.closest('.quick-connect-input') && navigator.clipboard?.readText))"
  ]],
  // The WebRTC data channel bypasses the app's authenticated sockets.
  ['electerm-remote/peer.js', [
    'channel.send(JSON.stringify(message))',
    "channel.send(JSON.stringify(message))\n    if (message.type !== 'release') window.api.remoteViewerActivity(id)"
  ]],
  ['session/session.jsx', [
    `if (type === terminalRemoteType && window.et.isWebApp) {
        return <div className='pd2' role='alert'>{e('openBookmarkInDesktop')}</div>`,
    `if (type === terminalRemoteType && window.api.remoteViewerError()) {
        return <div className='pd2' role='alert'>{window.api.remoteViewerError()}</div>`
  ]],
  // The keyboard belongs to the browser computer, not the Node server.
  ['electerm-remote/viewer-input.js', ["import { isMac } from '../../common/platform.js'", "import { isMacJs as isMac } from '../../common/platform.js'"]],
  ['vnc/vnc-session.jsx', ["from './clipboard-sync.js'", "from '../../../web-components/vnc-clipboard.js'"]]
]

function applyViewerHooks (sourceDir, target) {
  for (const [file, [anchor, replacement]] of changes) {
    const installed = `${sourceDir}/components/${file}`
    const source = readFileSync(installed, 'utf8')
    if (source.split(anchor).length !== 2) throw new Error(`Electerm Web hook did not match ${file}`)
    const result = source.replace(anchor, replacement)
    writeFileSync(`${target}/components/${file}`, result)
  }
}

export function prepareLocalClient (sourceDir, target) {
  cpSync(sourceDir, target, { recursive: true })
  cpSync('build/replace/src/client/electerm-react', target, { recursive: true })
  applyViewerHooks(sourceDir, target)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  applyViewerHooks('node_modules/@electerm/electerm-react/client', 'src/client/electerm-react')
}
