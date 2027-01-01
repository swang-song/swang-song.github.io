/**
 * The player address behind a normal YouTube or Bilibili link, or null when the link is of another kind.
 * Without its own numbers Bilibili's player on phones has to ask for them first, which Bilibili refuses.
 */
export function playerUrl(link: string, numbers?: { aid: number; cid: number }): string | null {
  const { hostname, pathname, searchParams } = new URL(link)
  const host = hostname.replace(/^(www|m)\./, '')
  const parts = pathname.split('/').filter(Boolean)

  let youtube: string | null | undefined
  if (host === 'youtu.be') youtube = parts[0]
  if (host === 'youtube.com') youtube = parts[0] === 'shorts' ? parts[1] : searchParams.get('v')
  if (youtube) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtube)}?autoplay=1&rel=0`

  if (host === 'bilibili.com' && parts[0] === 'video' && parts[1]) {
    return `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(parts[1])}${numbers ? `&aid=${numbers.aid}&cid=${numbers.cid}` : ''}&autoplay=1&danmaku=0`
  }
  return null
}

/** Whether YouTube answers here. In mainland China it does not, and its player would stay blank. */
export function youtubeAnswers(): Promise<boolean> {
  return Promise.race([
    fetch('https://www.youtube-nocookie.com/favicon.ico', { mode: 'no-cors', cache: 'no-store' }).then(() => true),
    new Promise<boolean>((resolve) => setTimeout(resolve, 4000, false)),
  ]).catch(() => false)
}
