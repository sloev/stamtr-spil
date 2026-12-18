/* SPOR rooms — sound marks. A painter says where something in its picture
   makes a sound (a stove, an open fire, a ticking clock); the audio engine
   collects these marks and plays that sound from that spot in 3D. Marks are
   only collected when V.sounds is an array (the audio engine surveys each
   scene once as it is entered), so normal painting pays nothing.
     kind    a sound name the audio engine knows (see docs/audio/sounds.js)
     wx      world x in px, the same space the player walks in
     h       height above the floor in px
     gain    optional loudness, 1 = normal */
export function hear(V, kind, wx, h, gain) {
  if (V.sounds) V.sounds.push({ kind, x: wx, h: h || 0, gain: gain == null ? 1 : gain });
}
