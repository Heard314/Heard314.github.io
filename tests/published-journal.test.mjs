// 对最终静态站做发布前检查，防止链接断开、示例混入正式手记或插画缺失。
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parseHTML } from 'linkedom'

// root 是本次构建输出，home、archive 对应首页和年表，cards 为首页可读的手记入口。
const root = 'dist'
const home = readPage('index.html')
const archive = readPage('archive/index.html')
const cards = [...home.querySelectorAll('.cover a')]

/** 解析相对路径 relativePath 对应的静态 HTML，并拒绝无法解码的文本。 */
function readPage(relativePath) {
  const markup = readFileSync(join(root, relativePath), 'utf8')
  assert.ok(!markup.includes('\uFFFD'), relativePath)
  return parseHTML(markup).document
}

/** 提取页面 page 中匹配 selector 的所有站内链接，用于对照各入口的顺序。 */
function paths(page, selector) {
  // anchor 为当前选中的链接。
  return [...page.querySelectorAll(selector)].map(anchor => anchor.getAttribute('href'))
}

// 确认站名以真实文本供读屏读取，扉页可直接翻到手记目录。
test('扉页、站点标题和插画目录一致', () => {
  // name 是站主使用的完整拼写，entry 是封面下方的翻页链接。
  const name = 'Exile‘s Echo'
  const entry = home.querySelector('.enter')
  assert.equal(home.title, name)
  assert.equal(home.querySelector('h1').textContent.trim(), name)
  assert.equal(home.querySelector('meta[property="og:title"]').getAttribute('content'), name)
  assert.ok(home.querySelector('.meadow img[alt]').alt)
  assert.equal(entry.getAttribute('href'), '#notes')
  assert.equal(home.querySelectorAll('#notes .cover-art img').length, cards.length)
})

// 检查文章在首页、归档和搜索中的链接、日期顺序与唯一性。
test('首页、归档和搜索公开同一批手记', () => {
  const articles = paths(home, '.cover a')
  assert.equal(new Set(articles).size, cards.length)
  assert.deepEqual(paths(archive, '.archive-row'), articles)
  assert.deepEqual(paths(home, '.result'), articles)
  // card 是首页入口，dates 为发布时间，分组后应仍为倒序。
  const dates = cards.map(card => card.querySelector('time').getAttribute('datetime'))
  assert.deepEqual(dates, [...dates].sort().reverse())
  // 正式与示例是两套互斥的内容，每个入口都要有正文。
  const samples = home.querySelectorAll('.cover .sample').length
  assert.ok(samples === 0 || samples === articles.length)
  for (const card of cards) {
    // route 为完整站内地址，detail 是对应的文章页。
    const route = card.getAttribute('href')
    const detail = readPage(join(decodeURIComponent(route), 'index.html'))
    assert.equal(detail.querySelector('h1').textContent, card.querySelector('h3').textContent)
    assert.equal(detail.querySelector('.note-art img').src, card.querySelector('.cover-art img').src)
    assert.ok(detail.querySelector('.prose').textContent.trim(), route)
    assert.equal(Boolean(detail.querySelector('.note-meta small')), samples > 0)
    assert.equal(Boolean(detail.querySelector('.following')), articles.length > 1)
  }
})

// 检查每个页面的站内链接、锚点、脚本和图片，并验证样式引用的外部文件。
test('静态站内链接和本地资源均可访问', () => {
  // file 为相对文件名，targets 为当前文件引用的本地资源。
  for (const file of readdirSync(root, { recursive: true })) {
    const targets = []
    if (file.endsWith('.html')) {
      const page = readPage(file)
      assert.equal(page.querySelectorAll('h1').length, 1, file)
      // node 是引用资源或目标页面的元素，reference 为相对站点根目录的地址。
      for (const node of page.querySelectorAll('[src], [href]')) {
        const reference = node.getAttribute('src') ?? node.getAttribute('href')
        if (reference.startsWith('#') && reference.length > 1) assert.ok(page.getElementById(decodeURIComponent(reference.slice(1))), file + reference)
        if (reference.startsWith('/') && !reference.startsWith('//')) targets.push(reference)
      }
    } else if (file.endsWith('.css')) {
      // match 仅收集站内绝对路径，跳过内嵌的图形和外部网址。
      const css = readFileSync(join(root, file), 'utf8')
      for (const match of css.matchAll(/url\(["']?(\/[^"')]+)["']?\)/g)) targets.push(match[1])
    }
    // target 是完整引用，pathname 移除查询和锚点，output 为 Pages 实际要读取的文件。
    for (const target of targets) {
      const pathname = decodeURIComponent(target.split(/[?#]/)[0])
      const output = join(root, pathname, pathname.endsWith('/') ? 'index.html' : '')
      assert.ok(existsSync(output), file + ' → ' + target)
    }
  }
})
