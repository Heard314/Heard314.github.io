// 协调站点导航、主题、全文搜索与首页互动，跨页使用单次全局监听。
import { navigate } from 'astro:transitions/client'
import { showPlayback, togglePlayback } from './surf'

// 提示停留时间以毫秒计，hideNotice 为待清理的单次计时器标识。
const NOTICE_MS = 2400
let hideNotice: number | undefined

/** 在浮层中显示短消息 message，连续触发时只保留最后一条。 */
function notify(message: string): void {
  // toast 是当前页面的无障碍状态区。
  const toast = document.querySelector<HTMLElement>('#notice')!
  toast.textContent = message
  toast.hidden = false
  window.clearTimeout(hideNotice)
  // 到时隐藏提示，避免长期遮挡阅读内容。
  hideNotice = window.setTimeout(() => { toast.hidden = true }, NOTICE_MS)
}

/** 根据当前主题更新切换按钮的名称。 */
function describeTheme(): void {
  // button 为图标按钮，action 是点击后将执行的操作。
  const button = document.querySelector<HTMLButtonElement>('#theme')!
  const action = document.documentElement.dataset.theme === 'night' ? '切换到白天' : '切换到夜晚'
  button.title = action
  button.setAttribute('aria-label', action)
}

/** 先更新当前文档，存储不可用时仍允许本次会话切换。 */
function toggleTheme(): void {
  // root 记录主题，theme 为切换后的纸张配色。
  const root = document.documentElement
  const theme = root.dataset.theme === 'night' ? 'day' : 'night'
  root.dataset.theme = theme
  try { localStorage.setItem('echo-theme', theme) } catch { /* 隐私模式仅保留当前文档的选择。 */ }
  describeTheme()
}

/** 展开或收起移动导航，expanded 为目标展开状态。 */
function showMenu(expanded: boolean): void {
  // toggle 同时向读屏工具报告菜单状态和操作名称。
  const toggle = document.querySelector('#menu-toggle')!
  toggle.setAttribute('aria-expanded', String(expanded))
  toggle.setAttribute('aria-label', expanded ? '收起导航' : '展开导航')
  document.querySelector('#menu')!.classList.toggle('open', expanded)
}

/** 打开搜索并把输入焦点交给关键词框。 */
function openSearch(): void {
  showMenu(false)
  document.querySelector<HTMLDialogElement>('#search')!.showModal()
  document.querySelector<HTMLInputElement>('#query')!.focus()
}

/** 在本地搜索标题、分类和正文，所有空格分隔的关键词都须匹配。 */
function bindSearch(): void {
  // dialog 是原生模态框，query 为搜索输入，links 为结果，empty 为无匹配提示。
  const dialog = document.querySelector<HTMLDialogElement>('#search')!
  const query = dialog.querySelector<HTMLInputElement>('#query')!
  const links = [...dialog.querySelectorAll<HTMLAnchorElement>('[data-search]')]
  const empty = dialog.querySelector<HTMLElement>('#no-matches')!
  document.querySelector('#open-search')!.addEventListener('click', openSearch)
  // 按关闭按钮或点按对话框外的遮罩时回到页面。
  dialog.querySelector('#close-search')!.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    // bounds 是弹窗范围，event 的客户区坐标用于排除弹窗内部的空白。
    const bounds = dialog.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
  })
  // words 为读者输入的分词，link 的预生成索引必须包含每个 word。
  query.addEventListener('input', () => {
    const words = query.value.toLowerCase().trim().split(/\s+/)
    for (const link of links) link.hidden = !words.every(word => link.dataset.search!.includes(word))
    empty.hidden = links.some(link => !link.hidden)
  })
  // 回车打开当前第一个可见匹配，输入法选词时不跳转。
  query.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) links.find(link => !link.hidden)?.click()
  })
}

/** 点击扉页时让蓝蝶飞一圈，结束或切换到减少动效时回到花旁。 */
function bindButterfly(): void {
  // trigger 是插图的键盘和点按入口，flight 只负责蝴蝶横向飞行。
  const trigger = document.querySelector<HTMLButtonElement>('#flutter')
  const flight = document.querySelector<HTMLElement>('.flight')
  if (!trigger || !flight) return
  // 同一时间只允许一趟飞行，重复点按不会让蓝蝶跳回起点。
  trigger.addEventListener('click', () => flight.classList.add('flying'))
  // event 可能来自内部翅膀，只有整趟飞行结束时才清理状态。
  function land(event: AnimationEvent): void {
    if (event.target === flight) flight!.classList.remove('flying')
  }
  flight.addEventListener('animationend', land)
  flight.addEventListener('animationcancel', land)
}

/** 绑定手记筛选与随机阅读入口。 */
function bindShelf(): void {
  // cards 为本次公开手记，filters 为分类按钮，random 为随便看看入口。
  const cards = [...document.querySelectorAll<HTMLElement>('[data-category]')]
  const filters = [...document.querySelectorAll<HTMLButtonElement>('[data-section]')]
  const random = document.querySelector<HTMLButtonElement>('#shuffle')
  if (!random) return
  random.hidden = cards.length === 0

  // filter 对应当前选择，other 为其余按钮，card 对应单篇手记。
  for (const filter of filters) filter.addEventListener('click', () => {
    if (filter.getAttribute('aria-pressed') === 'true') return
    for (const other of filters) other.setAttribute('aria-pressed', String(other === filter))
    for (const card of cards) {
      card.hidden = filter.dataset.section !== '全部' && filter.dataset.section !== card.dataset.category
      card.classList.toggle('reveal', !card.hidden)
    }
    document.querySelector<HTMLElement>('#empty-section')!.hidden = cards.some(card => !card.hidden)
  })
  // 从所有已公开手记抽取一篇，直接跳往其永久链接。
  random.addEventListener('click', () => {
    const choice = cards[Math.floor(Math.random() * cards.length)]
    if (choice) void navigate(choice.querySelector('a')!.href)
  })
}

/** 复制文章永久链接，剪贴板被禁用时给出可手动复制的地址。 */
async function copyLink(): Promise<void> {
  // url 为去掉临时查询参数和锚点后的文章地址。
  const url = location.origin + location.pathname
  try {
    await navigator.clipboard.writeText(url)
    notify('手记链接已复制')
  } catch {
    window.prompt('复制这篇手记的链接', url)
  }
}

// event 提供即将显示的新文档。换页前继承主题并关闭原生对话框。
document.addEventListener('astro:before-swap', event => {
  event.newDocument.documentElement.dataset.theme = document.documentElement.dataset.theme
  document.querySelector<HTMLDialogElement>('#search')?.close()
})

// readyHeaders 按页面的页眉去重，已卸载的文档可由浏览器回收。
const readyHeaders = new WeakSet<HTMLElement>()

/** 首次加载和站内换页共用同一套绑定，避免重复响应按钮点击。 */
function bindPage(): void {
  // header 随页面一起替换，是本次初始化的唯一标记。
  const header = document.querySelector<HTMLElement>('#top')
  if (!header || readyHeaders.has(header)) return
  readyHeaders.add(header)
  describeTheme()
  showPlayback()
  bindSearch()
  bindShelf()
  bindButterfly()
  document.querySelector('#theme')!.addEventListener('click', toggleTheme)
  document.querySelector('#copy-link')?.addEventListener('click', copyLink)
  // 播放失败时提供明确反馈，用户仍可重试。
  document.querySelector('#sound')!.addEventListener('click', () => {
    void togglePlayback().catch(() => notify('海浪声播放失败，请检查浏览器的声音权限。'))
  })
}
bindPage()
document.addEventListener('astro:page-load', bindPage)

// 全站仅绑定一次按键。event 表示当前键盘事件，修饰键与文本输入保留原生行为。
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') showMenu(false)
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return
  if (event.target instanceof HTMLElement && event.target.matches('input,textarea,[contenteditable=true]')) return
  event.preventDefault()
  openSearch()
})

// event.target 为点击目标，点击菜单外部或选择栏目后收回浮层。
document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return
  // toggle 是实际命中的菜单按钮，点其他位置时不存在。
  const toggle = event.target.closest('#menu-toggle')
  showMenu(Boolean(toggle && toggle.getAttribute('aria-expanded') !== 'true'))
})
