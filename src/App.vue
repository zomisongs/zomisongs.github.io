<template>
  <header class="topbar">
    <div class="topbar-in">
      <a class="brand" href="#top"><span class="mark">♪</span><span>Zomi Worship<small>Collective</small></span></a>
      <nav class="topnav" aria-label="Main">
        <a href="#late">La Te</a>
        <a href="#lasate">La Sa Te</a>
        <a href="#" @click.prevent="goFav">Ka Deih Te</a>
      </nav>
    </div>
  </header>

  <div class="hero" id="top">
    <div class="hero-card">
      <img class="bg" :src="heroImg" alt="Mual tung ah Pasian bia in khut a lamto mite">
      <div class="hero-in">
        <p class="kicker">Zomi Biakna La Khan</p>
        <h1>Pasian phatna la te, mun khat ah</h1>
        <p>La thu, key leh BPM, chord leh video — Zomi biakna la te na phone pan a baihtakin na zong thei hi. La khat na deih leh na et phei in la thu hong kihong pah ding hi.</p>
        <form class="searchbar" role="search" @submit.prevent>
          <input v-model="query" type="search" placeholder="La min, la sa min zong in…" aria-label="La zong in" autocomplete="off">
          <button type="submit">Zong In</button>
        </form>
        <div class="hero-stats">
          <div><b>{{ CATALOG.length }}</b>La te</div>
          <div><b>{{ ARTISTS.length }}</b>La sa te</div>
          <div><b>{{ lyricsCount }}</b>La thu kim tawh</div>
          <div><b>{{ chordsCount }}</b>Achord kim tawh</div>
        </div>
      </div>
    </div>
  </div>

  <main class="wrap">
    <div class="chips" id="chips" role="group" aria-label="La khenna">
      <button v-for="chip in chips" :key="chip.value" class="chip" :data-filter="chip.value"
        :aria-pressed="currentFilter === chip.value" @click="setFilter(chip.value)">{{ chip.label }}</button>
    </div>
    <p class="note" v-if="filterNote">{{ filterNote }}</p>

    <section v-for="sec in sections" :key="sec.value" v-show="!searching && sectionSongs(sec.value).length" class="block" :id="'sec-' + sec.value">
      <div class="sec-head" :id="sec.value === 'latest' ? 'late' : undefined">
        <h2>{{ sec.title }}</h2><span class="count">{{ sectionSongs(sec.value).length }} la</span>
        <a v-if="sec.value === 'latest'" href="https://zomiworshipcollective.com/" target="_blank" rel="noopener">Khempeuh mu in →</a>
      </div>
      <div class="songlist">
        <SongCard v-for="(song, i) in sectionSongs(sec.value)" :key="song.id" :song="song"
          :rank="sec.value === 'top' ? i + 1 : 0" :is-fav="favs.has(song.id)"
          @open="openSong" @toggle-fav="toggleFav" />
      </div>
    </section>

    <section v-show="showAll" class="block" id="sec-all">
      <div class="sec-head"><h2>La Khempeuh — A–Z</h2><span class="count">{{ catalogList.length }} la</span><a href="https://zomiworshipcollective.com/lyrics/" target="_blank" rel="noopener">Original ah mu in →</a></div>
      <div class="letters" role="group" aria-label="La min a kipatna laibu (A–Z)">
        <button v-for="letter in letters" :key="letter" type="button" :data-letter="letter"
          :aria-pressed="catLetter === letter" @click="setLetter(letter)">{{ letter === 'ALL' ? 'Khempeuh' : letter }}</button>
      </div>
      <div class="songlist">
        <SongCard v-for="song in catalogList.slice(0, catShown)" :key="song.id" :song="song"
          :is-fav="favs.has(song.id)" @open="openSong" @toggle-fav="toggleFav" />
      </div>
      <div class="morewrap">
        <button v-if="catalogList.length - catShown > 0" class="morebtn" type="button" @click="catShown += CAT_PAGE">La {{ catalogList.length - catShown }} Mu Beh In ↓</button>
      </div>
    </section>

    <section v-show="searching" class="block" id="sec-results">
      <div class="sec-head"><h2>“{{ query.trim() }}” A Ding Zon Khiatna</h2><span class="count">{{ searchResults.length }} la kimu</span></div>
      <div v-if="searchResults.length" class="songlist">
        <SongCard v-for="song in searchResults" :key="song.id" :song="song"
          :is-fav="favs.has(song.id)" @open="openSong" @toggle-fav="toggleFav" />
      </div>
      <div v-else class="empty">La kimu lo hi. Min dang tawh zong kik in, ahih kei leh la sa min tawh zong in.</div>
    </section>

    <section class="block" id="lasate">
      <div class="sec-head"><h2>La Sa Te</h2><span class="count">La sa khat na et leh, ama la te hong kilang ding hi</span></div>
      <div class="artists">
        <button v-for="artist in ARTISTS" :key="artist" class="artist" @click="searchArtist(artist)">
          <span class="ava" :style="{ background: colorFor(artist) }">{{ initials(artist) }}</span>
          <b>{{ artist }}</b><span>{{ artistCount(artist) }} la</span>
        </button>
      </div>
    </section>
  </main>

  <footer>
    <div class="foot-in">
      La te leh la sa te: <a href="https://zomiworshipcollective.com/" target="_blank" rel="noopener">zomiworshipcollective.com</a> pan hi.
      Tedim Labu leh Galhiam Labu zong tua site ah kimu thei hi. ·
      <a href="https://www.facebook.com/zomiworshipcollective" target="_blank" rel="noopener">Facebook</a> ·
      <a href="https://www.instagram.com/zomiworshipcollective" target="_blank" rel="noopener">Instagram</a>
    </div>
  </footer>

  <div v-if="currentSong" class="overlay open" @click="closeSong"></div>
  <div v-if="currentSong" class="sheet open" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
    <div class="sheet-in">
      <div class="sheet-top">
        <div class="thumb" :style="{ background: colorFor(currentSong.artist || currentSong.title) }">{{ initials(currentSong.artist || currentSong.title) }}</div>
        <div><h3 id="sheetTitle">{{ currentSong.title }}</h3><div class="by">{{ currentSong.artist || 'Traditional' }}</div></div>
        <button class="closebtn" aria-label="Khak in" @click="closeSong">✕</button>
      </div>
      <div class="metarow">
        <span v-if="currentSong.phuak" class="m">Phuak: <b>{{ currentSong.phuak }}</b></span>
        <span v-if="currentSong.key" class="m">Key: <b>{{ currentSong.key }}</b></span>
        <span v-if="currentSong.bpm" class="m">BPM: <b>{{ currentSong.bpm }}</b></span>
        <span v-if="currentSong.tsig" class="m">Time: <b>{{ currentSong.tsig }}</b></span>
        <span class="m">La Thu: <b>{{ currentSong.lyrics ? 'Kim hi' : 'Original ah' }}</b></span>
        <span class="m">Achord: <b>{{ currentSong.chords ? 'Kim hi' : 'Original ah' }}</b></span>
      </div>
      <div class="tabs" role="tablist">
        <button v-for="tab in tabs" :key="tab" role="tab" :data-tab="tab" :aria-selected="activeTab === tab" @click="activeTab = tab">{{ tabLabel(tab) }}</button>
      </div>
      <div v-show="activeTab === 'lyrics'" id="tab-lyrics">
        <div class="toolrow">
          <button aria-label="La thu neu sak in" @click="changeFont(-0.08)">A−</button>
          <button aria-label="La thu lian sak in" @click="changeFont(0.08)">A+</button>
          <button @click="copyLyrics">La Thu Copy In</button>
        </div>
        <div class="lyrics" :style="{ fontSize: lyricSize + 'rem' }">
          <template v-if="currentSong.lyrics">
            <template v-for="(part, i) in currentSong.lyrics" :key="i">
              <div class="sec">{{ part[0] }}</div><p>{{ part[1] }}</p>
            </template>
          </template>
          <template v-else>
            <p class="note">Hih la thu pen hih khan ah ki koih nai lo hi. La thu kim, chord leh PowerPoint pen original site ah na mu thei hi:</p>
            <p><a :href="currentSong.url" target="_blank" rel="noopener"><b>Original ah la thu sim in →</b></a></p>
          </template>
        </div>
      </div>
      <div v-show="activeTab === 'chords'" id="tab-chords">
        <div v-if="currentSong.chords">
          <div class="toolrow transpose-row">
            <button aria-label="Key neu sak in" @click="transpose(-1)">−</button>
            <span class="transpose-key">Key: <b>{{ transposedKey }}</b><span v-if="transposeSteps !== 0"> ({{ originalKey }} {{ offsetLabel(transposeSteps) }})</span></span>
            <button aria-label="Key lian sak in" @click="transpose(1)">+</button>
            <button v-if="transposeSteps !== 0" @click="transposeSteps = 0">Original Key ah kik in</button>
          </div>
          <p v-if="currentSong.chordKey && currentSong.key && !currentSong.key.startsWith(currentSong.chordKey)" class="note">Achord sheet pen Key {{ currentSong.chordKey }} ah hi (la key: {{ currentSong.key }}).</p>
          <p class="note">Achord te pen a kikhengna word ah ki koih hi — original achord sheet a chord te order tawh kizui in.</p>
          <div class="chords" :style="{ fontSize: lyricSize + 'rem' }">
            <template v-for="(part, i) in currentSong.chords" :key="i">
              <div class="sec">{{ part.sec }}</div>
              <div v-for="(line, j) in part.lines" :key="j" class="chord-pair">
                <div v-if="line.segs" class="chord-line">
                  <span v-for="(seg, k) in line.segs" :key="k" class="chord-seg">
                    <span class="chord-seg-ch">{{ transposeLine(seg.ch, transposeSteps) }}</span>
                    <span class="chord-seg-tx">{{ seg.tx }}</span>
                  </span>
                </div>
                <template v-else>
                  <div v-if="line.c" class="chordline">{{ transposeLine(line.c, transposeSteps) }}</div>
                  <div v-if="line.l" class="chordlyric">{{ line.l }}</div>
                </template>
              </div>
            </template>
          </div>
          <div class="toolrow">
            <button @click="copyChords">Achord Copy In</button>
          </div>
        </div>
        <div v-else>
          <p class="note">Hih la achord pen hih khan ah ki koih nai lo hi. Achord sheet (Word/PDF) pen original la page ah na mu thei hi:</p>
          <p><a :href="currentSong.url" target="_blank" rel="noopener"><b>Original ah achord sim in →</b></a></p>
        </div>
      </div>
      <div v-show="activeTab === 'video'" id="tab-video">
        <div v-if="currentSong.yt" class="video-wrap">
          <iframe :src="'https://www.youtube.com/embed/' + currentSong.yt" :title="currentSong.title + ' video'" loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
        </div>
        <p v-else class="note">Video pen YouTube ah na zong thei hi: <a :href="'https://www.youtube.com/results?search_query=' + encodeURIComponent(currentSong.title + ' ' + (currentSong.artist || ''))" target="_blank" rel="noopener">“{{ currentSong.title }}” YouTube ah zong in →</a></p>
      </div>
      <div v-show="activeTab === 'more'" id="tab-more">
        <p class="note">Chord leh PowerPoint (biakinn ah zat ding) pen original la page ah download theih hi.</p>
        <div class="toolrow">
          <a :href="currentSong.url" target="_blank" rel="noopener">Original La Page →</a>
          <a href="https://zomiworshipcollective.com/" target="_blank" rel="noopener">Zomi Worship Collective →</a>
        </div>
        <p class="note">La sa: <b>{{ currentSong.artist || 'Traditional' }}</b><span v-if="currentSong.phuak"> · Phuak: <b>{{ currentSong.phuak }}</b></span></p>
      </div>
    </div>
  </div>
  <div class="toast" :class="{ show: toastMsg }" role="status">{{ toastMsg }}</div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { SONGS, CATALOG, ARTISTS } from './data/songs.js'
import SongCard from './components/SongCard.vue'
import { transposeLine, transposeKey, offsetLabel } from './utils/transpose.js'
import heroImg from './assets/hero.webp'

const PALETTE = ['#14534a', '#8a5a13', '#5b3a8a', '#8a2f3c', '#1f5f7a', '#6d4c1e', '#2e5e35', '#7a3b1f']
function colorFor(name) { let h = 0; for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 997; return PALETTE[h % PALETTE.length] }
function initials(name) {
  if (!name) return '♪'
  const p = name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean)
  if (!p.length) return '♪'
  return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase()
}

const CAT_PAGE = 80
const chips = [
  { value: 'all', label: 'La Khempeuh' },
  { value: 'top', label: 'La Thupi Pen Te' },
  { value: 'latest', label: 'La Thak Te' },
  { value: 'foryou', label: 'Nang A Ding' },
  { value: 'fav', label: '♥ Ka Deih Te' },
  { value: 'catalog', label: 'La Khempeuh A–Z' },
]
const sections = [
  { value: 'top', title: 'Hih Kha Ah La Thupi Pen Te' },
  { value: 'latest', title: 'La Thak Te' },
  { value: 'foryou', title: 'Nang A Ding La Te' },
  { value: 'artist', title: 'La Sa Te Pan La Te' },
]
const letters = ['ALL', 'A', 'B', 'C', 'D', 'E', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'S', 'T', 'U', 'V', 'Y', 'Z']
const tabs = ['lyrics', 'chords', 'video', 'more']
const tabLabel = (t) => ({ lyrics: 'La Thu', chords: 'Achord', video: 'Video', more: 'A Dang Te' }[t])

const favs = ref(new Set(JSON.parse(localStorage.getItem('zomi-favs') || '[]')))
const currentFilter = ref('all')
const query = ref('')
const catLetter = ref('ALL')
const catShown = ref(CAT_PAGE)
const currentSong = ref(null)
const activeTab = ref('lyrics')
const lyricSize = ref(1.06)
const transposeSteps = ref(0)
const toastMsg = ref('')
let toastTimer = null

const lyricsCount = computed(() => CATALOG.filter((s) => s.lyrics).length)
const chordsCount = computed(() => CATALOG.filter((s) => s.chords).length)
const originalKey = computed(() => {
  if (!currentSong.value) return ''
  // Chords are in the chord sheet's key (chordKey), which can differ from
  // the recording key shown in the song's Key field.
  return currentSong.value.chordKey || currentSong.value.key?.split(' ')[0] || ''
})
const transposedKey = computed(() => {
  if (!currentSong.value) return ''
  const base = currentSong.value.chordKey
    ? currentSong.value.chordKey + (currentSong.value.key?.includes('(') ? ' ' + currentSong.value.key.split(' ').slice(1).join(' ') : '')
    : currentSong.value.key
  if (!base) return ''
  return transposeKey(base, transposeSteps.value)
})
const searching = computed(() => query.value.trim().length > 0)
const showAll = computed(() => !searching.value && ['all', 'catalog', 'fav'].includes(currentFilter.value))
const filterNote = computed(() => {
  if (currentFilter.value === 'fav' && !searching.value && !CATALOG.some((s) => favs.value.has(s.id))) {
    return 'Na deih la om nai lo hi. La khatpeuh kiang ah ♥ na mek leh, hiah hong kilang ding hi.'
  }
  return ''
})
const searchResults = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  return CATALOG.filter((s) => (s.title + ' ' + (s.artist || '')).toLowerCase().includes(q))
})
const catalogList = computed(() => {
  let list = CATALOG.slice()
  if (currentFilter.value === 'fav') list = list.filter((s) => favs.value.has(s.id))
  if (catLetter.value !== 'ALL') list = list.filter((s) => s.title.toUpperCase().startsWith(catLetter.value))
  return list
})

function sectionSongs(sec) {
  let list = SONGS.filter((s) => s.sec === sec)
  if (currentFilter.value !== 'all' && currentFilter.value !== sec && currentFilter.value !== 'fav') list = []
  if (currentFilter.value === 'fav') list = list.filter((s) => favs.value.has(s.id))
  return list
}
function artistCount(a) { return CATALOG.filter((s) => s.artist === a).length }
function setFilter(f) { currentFilter.value = f; catShown.value = CAT_PAGE }
function setLetter(l) { catLetter.value = l; catShown.value = CAT_PAGE }
function goFav() {
  currentFilter.value = 'fav'
  document.getElementById('chips')?.scrollIntoView({ behavior: 'smooth' })
}
function searchArtist(a) {
  const n = artistCount(a)
  if (n === 0) { window.open('https://zomiworshipcollective.com/?s=' + encodeURIComponent(a), '_blank', 'noopener'); return }
  query.value = a
  document.getElementById('sec-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function showToast(msg) {
  toastMsg.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastMsg.value = '' }, 2200)
}
function toggleFav(id) {
  const next = new Set(favs.value)
  if (next.has(id)) { next.delete(id); showToast('Na deih te pan ki lakhia hi') } else { next.add(id); showToast('Na deih te ah ki koih hi ♥') }
  favs.value = next
  localStorage.setItem('zomi-favs', JSON.stringify([...next]))
}
function openSong(id) {
  const s = CATALOG.find((x) => x.id === id)
  if (!s) return
  currentSong.value = s
  activeTab.value = 'lyrics'
  transposeSteps.value = 0
  document.body.style.overflow = 'hidden'
}
function closeSong() {
  currentSong.value = null
  document.body.style.overflow = ''
}
function changeFont(d) { lyricSize.value = Math.min(1.4, Math.max(0.85, lyricSize.value + d)) }
function transpose(d) { transposeSteps.value = Math.min(11, Math.max(-11, transposeSteps.value + d)) }
async function copyChords() {
  if (!currentSong.value?.chords) return
  const s = currentSong.value
  const text = s.title + ' — Key ' + transposedKey.value + '\n' + s.chords.map((p) => p.sec + '\n' + p.lines.map((ln) => {
    if (ln.segs) return ln.segs.map((sg) => '[' + transposeLine(sg.ch, transposeSteps.value) + ']' + sg.tx).join('').replace(/[ \t]+$/, '')
    return (ln.c ? transposeLine(ln.c, transposeSteps.value) + '\n' : '') + (ln.l || '')
  }).join('\n')).join('\n\n')
  try { await navigator.clipboard.writeText(text); showToast('Achord copy ki zo hi ✓') }
  catch { showToast('Copy theih lo hi') }
}
async function copyLyrics() {
  if (!currentSong.value) return
  const s = currentSong.value
  const text = s.lyrics
    ? s.title + '\n' + s.lyrics.map((p) => p[0] + '\n' + p[1]).join('\n\n')
    : s.title + ' — ' + s.url
  try { await navigator.clipboard.writeText(text); showToast('La thu copy ki zo hi ✓') }
  catch { showToast('Copy theih lo hi') }
}
function onKey(e) { if (e.key === 'Escape') closeSong() }
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
watch(currentSong, (s) => { if (!s) document.body.style.overflow = '' })
</script>
