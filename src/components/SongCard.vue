<template>
  <div class="songcard-row">
    <button class="song" type="button" @click="$emit('open', song.id)">
      <span v-if="rank" class="rank">{{ rank }}</span>
      <span class="thumb" :style="{ background: colorFor(song.artist || song.title) }">{{ initials(song.artist || song.title) }}</span>
      <span class="meta"><b>{{ song.title }}</b><span>{{ song.artist || 'Traditional / La Lui' }}</span></span>
      <span class="badges">
        <span v-if="song.key" class="badge">Key {{ song.key.split(' ')[0] }}</span>
        <span v-if="song.bpm" class="badge grey">{{ song.bpm }} BPM</span>
        <span v-if="song.lyrics" class="badge">La Thu ✓</span>
        <span v-if="song.chords" class="badge">Achord ✓</span>
      </span>
    </button>
    <button class="fav" :class="{ on: isFav }" aria-label="Deih te ah koih in" type="button" @click.stop="$emit('toggle-fav', song.id)">♥</button>
  </div>
</template>

<script setup>
const props = defineProps({
  song: { type: Object, required: true },
  rank: { type: Number, default: 0 },
  isFav: { type: Boolean, default: false },
})
defineEmits(['open', 'toggle-fav'])

const PALETTE = ['#14534a', '#8a5a13', '#5b3a8a', '#8a2f3c', '#1f5f7a', '#6d4c1e', '#2e5e35', '#7a3b1f']
function colorFor(name) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 997
  return PALETTE[h % PALETTE.length]
}
function initials(name) {
  if (!name) return '♪'
  const p = name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean)
  if (!p.length) return '♪'
  return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase()
}
</script>

<style scoped>
.songcard-row { display: flex; gap: .4rem; align-items: stretch; }
.songcard-row .song { flex: 1; }
</style>
