import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// docs/ is not part of the site; watching it crashes the dev server on Windows when a file there is locked
export default defineConfig({ plugins: [react()], server: { watch: { ignored: ['**/docs/**'] } } })
