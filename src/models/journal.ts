// 定义手记字段、分类封面和站点导航，供内容加载器与各页面共用。
import { z } from 'astro/zod'

// 分类、默认封面与图标顺序一起决定首页筛选栏的显示。
export const sections = {
  学习: { icon: 'butterfly', cover: '/art/swallowtail.webp' },
  工作: { icon: 'bird', cover: '/art/robin.webp' },
  生活: { icon: 'leaf', cover: '/art/wild-strawberry.webp' },
} as const
export type Section = keyof typeof sections
export const categories = Object.keys(sections) as Section[]

// 只接收本地的公开图片。日期统一为 UTC 日历日，跨时区阅读时不偏移。
const coverPath = z.string().regex(/^\/(?!\/)[^?#]+\.(?:webp|png|jpe?g|avif)$/i)
export const noteFields = z.object({
  title: z.string().trim().min(1),
  date: z.union([z.date(), z.iso.date()]).pipe(z.coerce.date()),
  category: z.enum(categories),
  summary: z.string().trim().min(1),
  cover: coverPath.optional(),
  sample: z.boolean().default(false),
})

// 文章、列表和地址类型区分 Markdown 元信息、正文和前端路由。
export type Note = import('astro:content').CollectionEntry<'posts'>
export type Edition = readonly Note[]
export type NotePath = `/notes/${string}/`
export type DateLabel = string
export type CoverPath = string
export type SearchText = string
export type PageName = '首页' | '手记' | '归档' | '关于我'
export type NavigationLink = { title: PageName; href: string }
export type PageDetails = { title: string; active: PageName; description?: string; image?: CoverPath }
export type NotePage = { note: Note; next?: Note }
export type ArchiveGroup = { year: string; notes: Note[] }

// 公开署名沿用 GitHub 昵称，简介仅列举站主愿意分享的主题。
export const author = 'Heard314'
export const journalName = 'Exile‘s Echo'
export const description = 'Heard314 的个人手记，写学编程时遇到的问题、工作中的小发现和生活小结。'
export const navigation: NavigationLink[] = [
  { title: '首页', href: '/' }, { title: '手记', href: '/#notes' },
  { title: '归档', href: '/archive/' }, { title: '关于我', href: '/about/' },
]
