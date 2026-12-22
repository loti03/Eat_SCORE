import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * Vite 配置：
 * - base 用相对路径 './'，保证打包后放在任意子目录（如发布文件）都能正常加载图片与资源
 * - dev 服务器端口 5173，并代理 /api 到后端 8080，方便前后端联调时消除跨域
 */
export default defineConfig({
  base: './',
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})
