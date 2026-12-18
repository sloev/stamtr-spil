/* SPOR audio — the sound catalogue. Every file is a seamless mono loop cut
   by tools/make_loop.py (mono because each sound is placed in 3D by an HRTF
   panner). Sources and licences: CREDITS.md in this folder.
     file    under audio/sfx/
     gain    base loudness
     ref     distance in metres at which the sound is at full loudness;
             it falls off beyond that (inverse distance law)
     bed     an ambience bed: played from several points around the
             listener at once, so it surrounds instead of coming from a spot */
export const SOUNDS = {
  stove: { file: 'stove.mp3', gain: 0.9, ref: 1.2 },          // wood fire crackling inside an iron or tiled stove
  fire: { file: 'fire.mp3', gain: 1.0, ref: 1.6 },            // an open fire: hearths, burning buildings
  clock: { file: 'clock.mp3', gain: 0.45, ref: 0.8 },         // a ticking wall clock
  day: { file: 'country-day.mp3', gain: 0.7, bed: true },     // countryside in summer, birdsong
  night: { file: 'country-night.mp3', gain: 0.7, bed: true }, // rural night: crickets, distant dog, owl
  shore: { file: 'shore.mp3', gain: 0.6, bed: true },         // small waves lapping, faint gulls
  wind: { file: 'wind.mp3', gain: 0.55, bed: true }           // a steady breeze
};
