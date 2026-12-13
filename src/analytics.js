// GoatCounter-mätning: anonym, inga cookies, ingen persondata.
// Sidvisningar räknas av count.js (script-taggen i index.html).
// Händelser skickas via count({path, title, event:true}) och köas
// tills count.js har laddat.

const queue = []
let flushing = false

export function slugify(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'okand'
}

function isLocal() {
  const h = window.location.hostname
  return h === 'localhost' || h === '127.0.0.1' || h === '' || window.location.protocol === 'file:'
}

function flush() {
  if (flushing) return
  flushing = true
  const tryFlush = () => {
    const count = window.goatcounter && window.goatcounter.count
    if (typeof count === 'function') {
      while (queue.length) {
        try { count(queue.shift()) } catch { /* mätning får aldrig störa sidan */ }
      }
      flushing = false
    } else if (queue.length) {
      setTimeout(tryFlush, 300)
    } else {
      flushing = false
    }
  }
  tryFlush()
}

export function trackEvent(path, title) {
  if (typeof window === 'undefined' || isLocal()) return
  queue.push({ path, title, event: true })
  flush()
}

function songPath(prefix, song) {
  return `${prefix}/${song.id}-${slugify(song.title)}`
}
function songTitle(prefix, song) {
  return prefix + song.title + (song.artist ? ` — ${song.artist}` : '')
}

export function trackSongOpen(song) {
  trackEvent(songPath('song', song), songTitle('', song))
}
export function trackVideo(song) {
  trackEvent(songPath('video', song), songTitle('Video: ', song))
}
export function trackFavorite(song, added) {
  trackEvent(songPath(added ? 'favorite' : 'unfavorite', song),
    songTitle(added ? 'Favorite: ' : 'Unfavorite: ', song))
}
export function trackCopy(song) {
  trackEvent(songPath('copy', song), songTitle('Copy lyrics: ', song))
}

// En händelse per färdig sökning, inte per tangenttryck.
// Väntar tills användaren slutat skriva och deduplicerar samma
// sökning i rad.
let searchTimer = null
let lastSearch = ''
export function trackSearch(rawQuery) {
  const q = (rawQuery || '').trim().toLowerCase().replace(/\s+/g, ' ')
  clearTimeout(searchTimer)
  if (q.length < 2) return
  searchTimer = setTimeout(() => {
    if (q === lastSearch) return
    lastSearch = q
    trackEvent(`search/${slugify(q)}`, `Search: ${q}`)
  }, 1200)
}
