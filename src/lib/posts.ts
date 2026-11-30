import { getCollection, type CollectionEntry } from "astro:content"
import { DATE_MENTION } from "../markdown/date-badge"

// 공개 글만, 최신순
export async function getPosts() {
  const posts = await getCollection("posts", ({ data }) => !data.draft)
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

export function formatDate(date: Date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`
}

// "YYYY.MM.DD" (본문 "추가" 뱃지와 같은 형식)
export function formatBadgeDate(date: Date) {
  const p = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}.${p(date.getMonth() + 1)}.${p(date.getDate())}`
}

// 마지막 업데이트일: 본문 @YYYY-MM-DD(덧붙인 날 뱃지)와 frontmatter updated 중 가장 늦은 날.
// 글을 한 번 쓰고 계속 덧붙이는 방식이라, 덧붙일 때 이미 쓰는 @날짜를 그대로 업데이트일로 쓴다.
// 작성일보다 늦을 때만 돌려준다. 코드 안의 @날짜는 뱃지가 되지 않으므로 빼고 센다.
export function updatedAt(post: CollectionEntry<"posts">): Date | null {
  const body = (post.body ?? "")
    .replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1/gm, "")
    .replace(/`[^`\n]*`/g, "")
  let latest = post.data.updated ?? null
  for (const m of body.matchAll(DATE_MENTION)) {
    const d = new Date(`${m[2]}-${m[3]}-${m[4]}`) // frontmatter date와 같은 방식(UTC 자정)
    if (!latest || d > latest) latest = d
  }
  return latest && latest > post.data.date ? latest : null
}
