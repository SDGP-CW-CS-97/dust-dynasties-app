# Chapter 1 animation files

Everything the animated scenes in Chapter 1 use. The script that says which picture shows on which line is `src/data/scenePlays.js`.

- `characters/` the knight and Chitra, one picture per face, all lined up so they swap cleanly.
  Each face has a mouth closed and a mouth open version (for example `knight-curious.webp` and `knight-curious-open.webp`).
  To replace a face, keep the same size (knight 890x1100, Chitra 849x1100) and the same position, or it will jump.
- `backgrounds/` one clean background per scene, 1920x1080, no characters.
- `portraits/` the round faces in the dialogue box.
- `clips/` short pieces of Dinuthara's animation: the title cards and the cutaways (villages, farming...).
  The dialogue box covers the bottom of the clip, so the old subtitles there don't show.
- `audio/` the arrival sound and the background ambience loop for each scene.
