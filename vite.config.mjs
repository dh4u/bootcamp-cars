import { defineConfig, loadEnv, transformWithEsbuild } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'REACT_APP_')
  const definitions = Object.fromEntries(
    Object.entries(env).map(([key, value]) => [`process.env.${key}`, JSON.stringify(value)])
  )
  return {
    plugins: [
      {
        name: 'jsx-in-javascript',
        enforce: 'pre',
        async transform(source, id) {
          if (/\/src\/.*\.js$/.test(id)) {
            return transformWithEsbuild(source, id, { loader: 'jsx', jsx: 'transform' })
          }
        }
      },
      react({ jsxRuntime: 'classic' })
    ],
    optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
    server: { host: '127.0.0.1', port: 3000, strictPort: true },
    define: { ...definitions, 'process.env.PUBLIC_URL': '""' },
    test: { environment: 'jsdom', globals: true }
  }
})
