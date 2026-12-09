// Transpose chord symbols by semitones.
// Handles sharps/flats, minor (m), 7, maj7, sus, dim, aug, add9, and slash
// chords (e.g. C/E, G/B, F#m7/C#). Non-chord tokens (".", "|", numbers) pass through.
const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cm', 'Fm', 'Bbm', 'Ebm', 'Gm', 'Dm'])

function noteIndex(note) {
  const sharp = SHARP.indexOf(note)
  if (sharp >= 0) return sharp
  const flat = FLAT.indexOf(note)
  if (flat >= 0) return flat
  return -1
}

function spell(index, useFlats) {
  const i = ((index % 12) + 12) % 12
  return (useFlats ? FLAT : SHARP)[i]
}

// Transpose a single note name (e.g. "F#" -> "G" at +1)
export function transposeNote(note, semitones, useFlats = false) {
  const idx = noteIndex(note)
  if (idx < 0) return note
  return spell(idx + semitones, useFlats)
}

// Transpose one chord token, e.g. "Em" -> "F#m", "C/E" -> "D/F#", "Bb maj7" handled as "Bbmaj7"
export function transposeChord(chord, semitones) {
  if (!chord || !semitones) return chord
  const m = chord.match(/^([A-G])([#b]?)([^/]*)(?:\/([A-G][#b]?))?$/)
  if (!m) return chord
  const [, letter, acc, suffix, bass] = m
  const root = letter + (acc || '')
  // Prefer flat spelling if the original chord used a flat, or the
  // transposed root lands in a flat key area and the chord was not sharp.
  const useFlats = root.includes('b')
  let out = transposeNote(root, semitones, useFlats) + (suffix || '')
  if (bass) out += '/' + transposeNote(bass, semitones, bass.includes('b'))
  return out
}

// Transpose every chord token in a chord line ("D  G A  D" -> "E  A B  E" at +2).
// Tokens that are not chords (".", "|", "x2", numbers) are left alone.
export function transposeLine(line, semitones) {
  if (!line || !semitones) return line
  return line
    .split(/(\s+)/)
    .map((tok) => {
      if (/^\s+$/.test(tok)) return tok
      if (/^[A-G][#b]?(m|maj|min|dim|aug|sus|add|2|4|5|6|7|9|11|13|°|ø|$|\/)/.test(tok) || /^[A-G][#b]?$/.test(tok)) {
        return transposeChord(tok, semitones)
      }
      return tok
    })
    .join('')
}

// "D (Pasal)" / "Eb (Numei)" -> transposed key string, keeping the suffix.
export function transposeKey(keyStr, semitones) {
  if (!keyStr || !semitones) return keyStr
  const m = keyStr.match(/^([A-G][#b]?)(.*)$/)
  if (!m) return keyStr
  const useFlats = FLAT_KEYS.has(m[1]) || m[1].includes('b')
  return transposeNote(m[1], semitones, useFlats) + m[2]
}

// Signed label for the transpose offset, e.g. +2 / -1 / 0
export function offsetLabel(semitones) {
  if (semitones === 0) return '0'
  return (semitones > 0 ? '+' : '') + semitones
}
