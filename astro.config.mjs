// 配置个人主页的正式域名、文章路径和代码块的昼夜配色。
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://heard314.github.io',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } }
  }
})
