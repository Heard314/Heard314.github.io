// 将 posts 下的每篇 Markdown 加载成经过校验的手记。
import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { noteFields } from './models/journal'

// 文件名生成固定链接，忽略以下划线开头的本地草稿。
const posts = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './posts' }),
  schema: noteFields,
})
export const collections = { posts }
