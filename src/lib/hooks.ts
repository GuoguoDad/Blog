import { useEffect } from 'react'

const SITE_NAME = 'GuoguoDad'
const DEFAULT_TITLE = `${SITE_NAME} · 把踩过的坑，写成能看懂的字`

/**
 * title = null  -> 不改标题（交给外层页面控制）
 * title = ''    -> 使用站点默认标题
 */
export function usePageTitle(title: string | null): void {
  useEffect(() => {
    if (title === null) return
    document.title = title ? `${title} · ${SITE_NAME}` : DEFAULT_TITLE
  }, [title])
}
