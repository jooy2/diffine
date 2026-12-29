# TODO

Work that is planned but not started. An item leaves this list when it ships, and what it ships as goes in `packages/react/CHANGELOG.md`. Anything already released is not here; the changelog is the record of that.

## Three-way merge

`applyChanges` puts a pair of arrows on every change and writes one side's version over the other's, which answers "keep this, or put the other one back". It does not answer the question a merge asks: two people edited the same file from the same starting point, and which of the three versions wins.

What it would take:

- A `base` prop, and a comparison of three documents rather than two. A run where only one side moved is that side's; a run where both moved is a conflict.
- Somewhere in `DiffRow` for a conflict to live, or a result shape of its own. The current row holds two sides and a conflict has three.
- A view for it: three panes, or two with the base between them, and a way to take either side or to write something else.
- What `formatPatch` does with a conflict, which is probably nothing — a patch has no way of saying it.

It is a feature in its own right rather than a larger `applyChanges`, and the row model is the part to settle first.

## Audio diff

Two versions of a recording, and which stretches of it changed. It would follow the split pictures already have: an engine that takes decoded samples and returns a value, and a component that opens the files and draws the answer.

Subtracting one waveform from the other does not work as the comparison. A file that starts 1,105 samples late, about 0.025 seconds, agrees with the original at almost no sample and sounds the same. What worked in a trial was to line the two up first and then compare their spectra, a short frame at a time.

The trial was a throwaway script over three minutes of synthesised mono at 44.1 kHz, encoded for real and decoded again:

- MP3 at 64 kbps against the original: no frame differed by more than 3 dB, so an encoder's own noise can sit under a tolerance.
- Two seconds replaced at 90 s, then AAC at 128 kbps: found at 89.97 to 91.96 s.
- 1.537 seconds inserted at 60 s, then MP3 at 64 kbps: one offset for the whole file marked most of what came after the insertion as changed. Looking for an offset per block of three seconds found the insertion and its length.
- The walk the text engine uses, with a tolerance in place of equality, gave up on the same insertion encoded as AAC.
- Unoptimised, the spectra took 0.7 seconds a file and the offsets per block 4.2 seconds.

No real music has been tried. A track built out of a repeated loop lines up with itself in several places, and that is the case most likely to go wrong.

What it would take:

- `diffAudio(before, after)` over channels of samples and a sample rate, returning the stretches that changed, arrived or went, and how alike the two are. Decoding stays outside it, as it does for `diffImage`, so the call can run in a worker.
- Alignment that is on by default. MP3 and AAC encoders pad the start and the end of a file, and browsers may not agree on how much of that they trim.
- An `AudioDiff` view: two waveforms sharing one zoom and one position, the changed stretches marked, the buttons that step between them, and playback that switches sides without losing its place.
- A cap on length, as `maxPixels` is for pictures. Three minutes of stereo at 44.1 kHz is about 64 MB of samples a side.
- In React, `decodeAudioData`, which needs no dependency. It resamples to the rate of its context, and the specification exposes it to a window only, so the decode cannot move to the worker with the comparison.
- In Flutter, samples handed over by the application. `dart:ui` has no audio decoder, and in December 2026 the `audio_decoder` plugin asked for Flutter 3.44 where this package supports 3.32. Decoding and playback would be callbacks, the way `onChoose` is.

The engine in React is the part to settle first, tried on real recordings before there is a view for it. The picture side is about 5,500 lines in React alone, which is the size to expect rather than that of an option.

## Demos for the newer props

The guide pages draw a real `TextDiff` through `<DiffineDemo>` for most of what they describe, and the props added since do not have one: `collapse`, `showInvisibles`, `applyChanges`, `renderGutter`, `renderWidget`, and `diff.ignore`.

Each needs the demo component to pass the prop through, and two of them need a sample to show it on — a log with timestamps in it for `ignore`, and something with tabs and trailing spaces for `showInvisibles`. `docs/.vitepress/theme/components/DiffineDemo.vue` is where the props are declared and `docs/.vitepress/theme/samples.ts` is where the documents are.
