// 根据公开手记和界面用字生成本地手写字体，浏览器只下载当前需要的字形。
import { readFile } from 'node:fs/promises'
import subsetFont from 'subset-font'
import { edition } from '../../journal'
import { categories, navigation } from '../../models/journal'

/**
 * 构建目录与页眉共用的 WOFF2 字体，缺少的字形由浏览器回退显示。
 * @type {import('astro').APIRoute}
 */
export const GET = async () => {
  // source 是安装在构建环境中的原始字体，notes 只包含访客可见的文章。
  const source = await readFile('node_modules/@fontsource/ma-shan-zheng/files/ma-shan-zheng-chinese-simplified-400-normal.woff2')
  const notes = await edition()
  // labels 包含翻页和搜索按钮，link 指导航项，note 指提供标题的手记。
  const labels = [
    '翻开手记 手记目录 全部 随便翻翻 查看全部归档 手记归档 搜索手记 没找到这篇手记 回首页翻翻',
    ...categories,
    ...navigation.map(link => link.title),
    ...notes.map(note => note.data.title),
  ]
  // font 用于生成静态资源，站点发布后不需要额外的字体服务。
  const font = await subsetFont(source, labels.join(''), { targetFormat: 'woff2' })
  return new Response(font, { headers: { 'Content-Type': 'font/woff2' } })
}
