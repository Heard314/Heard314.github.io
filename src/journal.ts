// 统一生成公开的手记列表、详情链接、封面和搜索索引。
import { getCollection } from 'astro:content'
import { sections, type Edition, type Note, type NotePath, type CoverPath, type DateLabel, type SearchText } from './models/journal'

/** 只要有正式手记，全站就停止展示示例。按日期倒序，同日按文件名排列。 */
export async function edition(): Promise<Edition> {
  // allNotes 包括示例，published 只含正式手记，note 是当前检查的手记。
  const allNotes = await getCollection('posts')
  const published = allNotes.filter(note => !note.data.sample)
  // newer、older 为当前排序比较的两篇文章。
  return (published.length ? published : allNotes).sort((newer, older) =>
    older.data.date.getTime() - newer.data.date.getTime() || newer.id.localeCompare(older.id))
}

/** 用手记 note 的文件名生成永久链接。 */
export function notePath(note: Note): NotePath {
  return `/notes/${note.id}/`
}

/** 手记 note 没有指定封面时，使用所属分类的插画。 */
export function coverFor(note: Note): CoverPath {
  return note.data.cover ?? sections[note.data.category].cover
}

/** 将手记 note 的发布日期转为不含时区的年月日。 */
export function calendarDay(note: Note): DateLabel {
  return note.data.date.toISOString().slice(0, 10)
}

/** 合并手记 note 的可检索信息，搜索时忽略英文大小写。 */
export function searchText(note: Note): SearchText {
  return [note.data.title, note.data.category, note.data.summary, calendarDay(note), note.body]
    .join(' ').replace(/\s+/g, ' ').toLowerCase()
}
