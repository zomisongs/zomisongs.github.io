<template>
  <!-- Låtvyn: texten direkt, en tydlig väg tillbaka -->
  <div v-if="currentSong" class="songpage">
    <header class="songbar">
      <button class="backbtn" type="button" @click="closeSong">← La Te</button>
      <div class="songtools">
        <button type="button" aria-label="La thu neu sak in" @click="changeFont(-0.08)">A−</button>
        <button type="button" aria-label="La thu lian sak in" @click="changeFont(0.08)">A+</button>
        <button type="button" class="heart" :class="{ on: favs.has(currentSong.id) }"
          :aria-pressed="favs.has(currentSong.id)"
          :aria-label="favs.has(currentSong.id) ? 'Na deih te pan lakhia in' : 'Na deih te ah koih in'"
          @click="toggleFav(currentSong)">{{ favs.has(currentSong.id) ? '♥' : '♡' }}</button>
      </div>
    </header>

    <main class="wrap songwrap">
      <h1>{{ currentSong.title }}</h1>
      <p class="by" v-if="currentSong.artist">{{ currentSong.artist }}</p>
      <p class="by" v-if="currentSong.phuak">Phuak: {{ currentSong.phuak }}</p>
      <p class="keyline" v-if="currentSong.key">🎸 Achord: <strong>{{ currentSong.key }}</strong></p>

      <div class="lyrics" :style="{ fontSize: lyricSize + 'rem' }">
        <template v-for="(part, i) in currentSong.lyrics" :key="i">
          <h2 class="sec">{{ part[0] }}</h2>
          <p>{{ part[1] }}</p>
        </template>
      </div>

      <div class="songactions">
        <button v-if="currentSong.yt && !showVideo" type="button" class="bigbtn" @click="openVideo">▶ Video</button>
        <div v-if="currentSong.yt && showVideo" class="video-wrap">
          <iframe :src="'https://www.youtube.com/embed/' + currentSong.yt + '?autoplay=1&rel=0'"
            :title="currentSong.title + ' video'"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
        </div>
        <a v-if="!currentSong.yt" class="bigbtn ghost" target="_blank" rel="noopener" @click="trackVideo(currentSong)"
          :href="'https://www.youtube.com/results?search_query=' + encodeURIComponent(currentSong.title + ' ' + (currentSong.artist || ''))">▶ Video YouTube ah zong in</a>
        <button type="button" class="bigbtn ghost" @click="copyLyrics">La Thu Copy In</button>
        <a class="origin" :href="currentSong.url" target="_blank" rel="noopener">Original la page →</a>
      </div>
    </main>
  </div>

  <!-- Listvyn: sök → lista → låt -->
  <div v-else>
    <header class="topbar">
      <div class="wrap topbar-in">
        <p class="brand">🎄 Zomi Worship Collective <span class="xmas">Merry Christmas</span></p>
        <form class="searchbar" role="search" @submit.prevent>
          <input ref="searchInput" v-model="query" type="search" inputmode="search"
            placeholder="La min, la sa, la thu zong in…" aria-label="La zong in"
            autocomplete="off" @input="onSearchInput">
          <button v-if="query" type="button" class="clearbtn" aria-label="Zonna phiat in" @click="clearQuery">✕</button>
        </form>
        <nav class="views" aria-label="La te, la sa te, ka deih te">
          <button type="button" :aria-pressed="view === 'songs'" :class="{ on: view === 'songs' }" @click="setView('songs')">La Te</button>
          <button type="button" :aria-pressed="view === 'artists'" :class="{ on: view === 'artists' }" @click="setView('artists')">La Sa Te</button>
          <button type="button" :aria-pressed="view === 'favs'" :class="{ on: view === 'favs' }" @click="setView('favs')">♥ Ka Deih Te</button>
        </nav>
      </div>
    </header>

    <main class="wrap">
      <!-- En enda A–Z-lista (eller sökresultat / favoriter / en artists låtar) -->
      <template v-if="view !== 'artists' || selectedArtist">
        <p class="count" aria-live="polite">
          <template v-if="selectedArtist && view === 'artists'">
            <button type="button" class="backlink" @click="selectedArtist = null">← La Sa Te</button>
            {{ selectedArtist }} · {{ list.length }} la
          </template>
          <template v-else-if="query.trim()">{{ list.length }} la kimu</template>
          <template v-else-if="view === 'favs'">{{ list.length }} la</template>
          <template v-else>{{ list.length }} la · A–Z</template>
        </p>

        <ul v-if="list.length" class="songlist">
          <li v-for="song in list" :key="song.id">
            <button type="button" class="songrow" @click="openSong(song.id)">
              <span class="songtext">
                <span class="songtitle">{{ song.title }}</span>
                <span class="songartist" v-if="song.artist || song.key">{{ song.artist }}<span v-if="song.key" class="keybadge">🎸 {{ song.key }}</span></span>
              </span>
              <span v-if="favs.has(song.id)" class="rowheart" aria-label="Na deih la">♥</span>
              <span class="chev" aria-hidden="true">›</span>
            </button>
          </li>
        </ul>
        <p v-else-if="view === 'favs' && !query.trim()" class="empty">
          Na deih la om nai lo hi. La khat na hon ciangin ♥ na mek leh, hiah hong kilang ding hi.
        </p>
        <p v-else class="empty">La kimu lo hi. Min dang tawh zong kik in.</p>
      </template>

      <!-- Artistlista: en enkel lista, ingen rutnätsvy -->
      <template v-else>
        <p class="count" aria-live="polite">{{ ARTISTS.length }} la sa te</p>
        <ul class="songlist">
          <li v-for="artist in ARTISTS" :key="artist">
            <button type="button" class="songrow" @click="selectedArtist = artist">
              <span class="songtext"><span class="songtitle">{{ artist }}</span></span>
              <span class="artistcount">{{ artistCount(artist) }} la</span>
              <span class="chev" aria-hidden="true">›</span>
            </button>
          </li>
        </ul>
      </template>

      <footer>
        La te: <a href="https://zomiworshipcollective.com/" target="_blank" rel="noopener">zomiworshipcollective.com</a>
      </footer>
    </main>
  </div>

  <div class="toast" :class="{ show: toastMsg }" role="status">{{ toastMsg }}</div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { CATALOG, ARTISTS } from './data/songs.js'
import { trackSongOpen, trackSearch, trackVideo, trackFavorite, trackCopy } from './analytics.js'

const norm = (s) => (s || '').toLowerCase().replace(/[’‘]/g, "'")
// Sökindex byggs en gång: titel, artist och låttext
const INDEX = CATALOG.map((s) => ({
  song: s,
  title: norm(s.title),
  artist: norm(s.artist),
  lyrics: norm((s.lyrics || []).map((p) => p[0] + ' ' + p[1]).join(' ')),
}))
const byTitle = (a, b) => a.title.localeCompare(b.title)

const view = ref('songs')
const query = ref('')
const selectedArtist = ref(null)
const currentSong = ref(null)
const showVideo = ref(false)
const searchInput = ref(null)
const lyricSize = ref(Number(localStorage.getItem('zomi-lyric-size')) || 1.1)
const favs = ref(new Set(JSON.parse(localStorage.getItem('zomi-favs') || '[]')))
const toastMsg = ref('')
let toastTimer = null
let savedScroll = 0

const list = computed(() => {
  let pool = INDEX
  if (view.value === 'favs') pool = pool.filter((e) => favs.value.has(e.song.id))
  if (view.value === 'artists' && selectedArtist.value) {
    pool = pool.filter((e) => e.song.artist === selectedArtist.value)
  }
  const q = norm(query.value.trim())
  if (!q) return pool.map((e) => e.song).sort(byTitle)
  // Titelträffar först, sedan artist, sist låttextträffar
  const rank = (e) => (e.title.startsWith(q) ? 0 : e.title.includes(q) ? 1 : e.artist.includes(q) ? 2 : 3)
  return pool
    .filter((e) => e.title.includes(q) || e.artist.includes(q) || e.lyrics.includes(q))
    .sort((a, b) => rank(a) - rank(b) || byTitle(a.song, b.song))
    .map((e) => e.song)
})

function artistCount(a) { return CATALOG.filter((s) => s.artist === a).length }
function setView(v) {
  view.value = v
  if (v !== 'artists') selectedArtist.value = null
  window.scrollTo(0, 0)
}
function onSearchInput() {
  trackSearch(query.value)
  if (query.value.trim() && view.value === 'artists') {
    view.value = 'songs'
    selectedArtist.value = null
  }
}
function clearQuery() {
  query.value = ''
  searchInput.value?.focus()
}
function showToast(msg) {
  toastMsg.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastMsg.value = '' }, 2200)
}
function toggleFav(song) {
  const id = song.id
  const next = new Set(favs.value)
  if (next.has(id)) { next.delete(id); showToast('Na deih te pan ki lakhia hi'); trackFavorite(song, false) }
  else { next.add(id); showToast('Na deih te ah ki koih hi ♥'); trackFavorite(song, true) }
  favs.value = next
  localStorage.setItem('zomi-favs', JSON.stringify([...next]))
}
function openSong(id) {
  const s = CATALOG.find((x) => x.id === id)
  if (!s) return
  savedScroll = window.scrollY
  currentSong.value = s
  showVideo.value = false
  trackSongOpen(s)
  nextTick(() => window.scrollTo(0, 0))
}
function openVideo() {
  showVideo.value = true
  if (currentSong.value) trackVideo(currentSong.value)
}
function closeSong() {
  currentSong.value = null
  showVideo.value = false
  nextTick(() => window.scrollTo(0, savedScroll))
}
function changeFont(d) {
  lyricSize.value = Math.min(1.5, Math.max(0.9, Math.round((lyricSize.value + d) * 100) / 100))
  localStorage.setItem('zomi-lyric-size', String(lyricSize.value))
}
async function copyLyrics() {
  const s = currentSong.value
  if (!s) return
  const text = s.title + '\n' + (s.lyrics || []).map((p) => p[0] + '\n' + p[1]).join('\n\n')
  try { await navigator.clipboard.writeText(text); showToast('La thu copy ki zo hi ✓'); trackCopy(s) }
  catch { showToast('Copy theih lo hi') }
}
function onKey(e) { if (e.key === 'Escape' && currentSong.value) closeSong() }
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>
