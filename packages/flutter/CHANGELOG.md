# Changelog

> This package's history. Each language Diffine ships for keeps its own changelog beside its own manifest, because they version independently.

## vNext (2026--)

## v1.1.0 (2026-12-29)

The documents gained a third layout, which draws an edited line once. A picture can be compared with a side that has none, and the panes of a picture comparison can run down the page instead of across it. Both views can be drawn larger or smaller with one number. Two pictures with nothing in common are compared about five times faster, and most of the fixes are to copying text and to moving and zooming a picture.

### Breaking changes

- **`DiffineStrings` takes three more words**, so an application that builds one from scratch has to give `imageAdded`, `imageRemoved` and `absent`. One built with `copyWith` over a locale's own table is unaffected.

- **`DiffineView` has a third value, `merged`.** A `switch` over it that names every value needs a case for it.

### Added

- **`DiffineView.merged` draws an edited line once.** The text both versions share is written once, and what went out is struck through next to what came in, so a reader sees `the quick slow fox` with `quick` struck out instead of one line for each version. A pair with nothing marked inside it, and a line with no counterpart, is drawn the way `DiffineView.unified` draws it, so with `DiffOptions.inline` set to `DiffInlineMode.none` the two views are the same.

  The rest of the widget reads a merged line for what it is. Copying it gives the line as it is now, without what went out. A search looks through both versions of it, so it finds a word that went out as well as a word of the new line with a deletion in the middle of it, and never a run of text that only the drawn line holds. A `highlight` is asked about each side and each run is coloured by its own, `renderGutter` and `renderWidget` are handed the line from `after`, and a screen reader hears which runs went out and which came in.

- **`DiffInlineResult.edits` and `DiffRow.edits` lay the two lines of a pair against each other.** They list every run of both lines in the order a reader meets them, as `DiffEdit`s with where each sits in each line. The two lists of segments cannot be laid against each other by counting once whitespace or case is being ignored, because an equal run is then a different length on each side, and drawing a pair as one line needs exactly that. A row is given `edits` only where its lines were marked inside; one without them, including a row an application built by hand, is drawn as two lines in the merged view. Both are optional arguments, so an object built by hand is unaffected.

- **`absent` compares a picture with the side it arrived on, or went away from.** A file added to a repository has nothing to put on the left and a file deleted from one has nothing to put on the right, and `ImageDiff` read both of those as a comparison waiting for its second picture. Naming the side that has none turns it into the comparison it is: every pixel of the picture that is there comes back as arrived or gone, the bar underneath says which of the two happened, and the empty pane says there is no picture rather than inviting one.

  It is an argument rather than a picture left out, because a side with nothing in it is usually a side whose picture has not arrived yet, and only the application can tell those apart. `strings.absent` is what the empty pane says, and `strings.imageAdded` and `strings.imageRemoved` are what the bar says.

- **`flow` runs the panes down the comparison instead of across it.** `DiffineImageFlow.down` puts one picture to a row, which is the way round a photograph, a banner, or any comparison in a column too narrow to cut in half wants to be read. Each pane carries its own name, because a row of titles over a column of panes names the wrong pictures, and the buttons take a row of their own above them. `DiffineImageFlow.across` is the default and is unchanged.

- **`scale` draws the text and the widget's own controls larger or smaller.** One number multiplies the document text, the gutter, the bars above and below, the buttons and their icons, the menus, the search and the loupe, so `1.25` is a quarter larger and `0.875` an eighth smaller without a theme being written out. A `font` is multiplied as well, `height` and the corner radius stay as the theme has them, and the pictures in `ImageDiff` are drawn the same at any scale, because their zoom is `viewport`.

### Changed

- **Two pictures with nothing in common are compared about five times faster.** Every pixel of such a pair differs, and each one was checked for an edge drawn smooth by looking for something level around it in both pictures before anything cheaper was asked. The screen did not move while that ran: a second and a half for two photographs of four million pixels. The check for something level now comes first and its answers are kept, which brings the same pair down to under a third of a second. The result is the same to the pixel.

### Fixed

- **A selection made on a page that did not have the keyboard can be copied straight away.** On the web, the first click in a pane gave the keyboard to the page, and the page handed it on to the first thing in reading order, the button for the previous change. Ctrl+C after that first selection went to the button and copied nothing until the pane was clicked again. The pane now takes the keyboard back.

- **Copying several lines keeps the line breaks between them.** The framework hands a selection over as the text of every line it covers run together, so three lines copied out of a pane arrived as one. Each line now hands over its own text with the breaks that follow it, empty lines of the document included, while a blank opposite a line and a folded band add nothing: what is copied is the document, as it is in the React package. It is the same for a key on the desktop and on the web.

- **A picture follows the pointer the whole way it is dragged, and the wheel zooms by every notch.** On the web, a browser hands over every move since the last frame at once, and a mouse that reports more often than the screen draws makes several of them a frame. Each was worked out from where the view stood when the frame began, so only the last one counted and the picture travelled a fraction of the distance the mouse did. The wheel lost notches the same way. Each move now starts where the one before it ended.

- **A pinch on a trackpad zooms the picture.** In a browser the engine hands a pinch over as a change of scale rather than as the wheel, and on a desktop as a gesture of its own, and the pane answered neither, so the fingers did nothing. Both now zoom about the fingers, as far as they moved.

- **The wheel no longer scrolls what a picture comparison sits in while it zooms the picture.** The pane acted on the wheel without claiming it, and a signal nobody claims goes on to the platform: a list around the comparison scrolled, and in a browser so did the page. The pane now claims what it acts on. `DiffineImageWheel.pan` still leaves the wheel to the page once the whole frame is in view.

- **The wipe has a grip.** The grip was drawn inside the line, and took the line's width of two pixels, so the handle was a slightly thicker stretch of the line. It is now a round grip on a one-pixel line, as in the React package, with a ring round it when the keyboard is on it.

- **Zooming in on a picture no longer slows every frame down.** The squares behind a see-through picture were drawn one at a time over the whole frame, and the box round a change a dash at a time along the whole of its sides, the parts outside the pane included. The work grew with the square of the zoom: a frame took a quarter of a second at seven times and nearly two at twenty. Both now draw only what the pane shows, the squares as one repeated tile and the dashes in one call, and a frame costs the same at any zoom.

- **A comparison is worked out again when the question changes, not only when a picture does.** The only thing that started one was a decode, so an `ImageDiff` whose pictures stayed where they were went on drawing the answer to the question before it: a different `diff`, a different `baseline`, or a `result` the application worked out somewhere else and handed over changed nothing on the screen. All four are now looked at when the widget is rebuilt.

  `DiffImageOptions` and `DiffImagesOptions` carry value equality for it. Two of them with the same numbers in them are the same question, which is what tells an option that changed from an application that writes its options inline and builds a new object every frame.

## v1.0.0 (2026-09-12)

The first release. Diffine for Flutter is the React package's engine and view, written again in Dart — the same comparison, the same rows, the same palette down to the colour values, and the same answers for the same arguments.

### Added

- **`TextDiff` compares two documents and draws what happened between them.** Lines are matched first and then the words inside a pair that was edited, so a changed word is a changed word rather than a changed line. Every part of the view is an argument with a default — `view`, `lineNumbers`, `markers`, `wrap`, `alignLines`, `collapse`, `context`, `connectors`, `syncScroll`, `header`, `navigation`, `search`, `summary`, `showInvisibles` — so the same widget covers a full side-by-side with connectors and a bare column of lines in a panel too narrow for anything else.

  Only the lines a reader can see are built, whichever way those arguments are set: the panes are lists rather than columns, so a comparison of twenty thousand lines draws the forty on the screen and the scrollbar is still the length of the document. There is no `virtualize` to turn off, because there was nothing left to turn off.

- **`mode: DiffineMode.editor` is the same view with the two panes made editable.** The field's own text is see-through and its caret is not, and the lines behind it are painted — so a tinted row, a marked word and a highlighter's colours sit under text somebody is typing, while the field goes on being a field with the framework's own undo, input method, selection and accessibility. `before`/`after` or `defaultBefore`/`defaultAfter` decide whether the documents are the application's or the widget's, `onBeforeChanged` and `onAfterChanged` report either way, and `readOnly` takes a side.

  `applyChanges` puts a pair of arrows on every change in the column between the panes, for the question a comparison of a saved version and a draft is usually read with: keep this, or put the other one back.

- **`ImageDiff` compares two pictures and draws what changed over both of them.** Four views rather than one — side by side, faded over each other, wiped across, or the mask on its own — because no single one of them answers "did this move, or did it change colour". `tolerance` sets how much of a difference counts, `ignoreAntialiasing` drops what a renderer's smoothing left behind, and `align` finds the offset between two shots that are not lined up.

  `loupe` shows the pixels under the pointer magnified, both sides at once, with the colour of the middle one written out and the point of the frame it sits at — because two panes at four hundred per cent say two pixels are different and stop there.

  The wheel zooms about the pointer, which `wheel` turns back into moving the picture for a comparison sitting in the middle of a screen that scrolls.

  `pictures` is several rather than two, and passing it is what turns the list on: each gets a pane of its own with what that picture disagrees with the baseline about marked on it, and the pane holding the baseline is marked with everywhere anything disagrees.

  `unchanged` decides what happens to the parts nothing happened to: drawn faint with the change at full strength, or not drawn at all so that the change is read as a picture on a plain ground rather than as a mark on one.

  A picture arrives as the bytes of a file, as a `ui.Image`, or as a buffer of pixels. There is no URL among them: fetching one is the application's to do. `onChoose` is the same refusal for opening a file — the widget draws the button and the application answers it, because a picker is a plugin and which plugin is the application's choice.

- **`diffImages` compares several pictures at once, and `imagesSimilarity` says how alike they are.** Three renderings of one screen, four exports of one asset, a saved version against the last five runs. Each picture is compared with a baseline exactly as `diffImage` would compare it, and the mask is a bit a picture rather than a kind — so `mask[pixel] != 0` is "does anything disagree here" and `mask[pixel] & (1 << i)` is "does this one". A byte holds eight, which is `kMostPictures`.

- **`imageSimilarity` answers how alike two pictures are, in one number.** `diffImage` says where two pictures differ, which is the question a reader looking at them has; a build with a threshold in it, a report ranking a hundred screenshots and a badge on a screen are all asking the shorter one. What comes back is a share from 0 to 1, the counts it came from, how large each picture was, and how far apart the pixels are on average — because a photograph saved again is unalike in most of its pixels and barely apart in any of them, and one number cannot say both.

- **The engine is its own thing.** `diffText`, `diffWords`, `diffCharacters`, `diffSequence`, `diffImage`, `imageSimilarity`, `paintDiffImage`, `parsePatch` and `formatPatch` touch no widget at all, so a build script, an isolate or a test can call them and hand the answer to the widget as a value. `diffSequence` takes any two lists of tokens, for an application whose pieces are neither lines nor words.

- **`parsePatch` reads a unified diff into exactly what `diffText` returns**, down to the words marked inside a pair of changed lines, and `formatPatch` writes one back out. A service that already holds the comparison can send a few kilobytes of patch instead of a few megabytes of documents. Where a patch is missing lines the numbers jump, and the viewer draws a band saying how many rather than pretending line 7 sits above line 40.

- **A search of its own for each pane**, with a button in the bar above it, a bar underneath it, and Ctrl+F for whichever pane the keyboard is in. Case, whole words and regular expressions are three switches inside the box; in the editor Ctrl+H opens the same bar with a row for replacing under it.

- **`language` colours the two documents**, from grammars that ship with the package. The identifiers are highlight.js's, so a `language` that works in a browser works here, and `kDiffineLanguages` is the whole list. The grammars are approximate on purpose — an app bundle has no network to fetch a real parser from, and colour is not the kind of answer that has to be right — and they never change the document: every run is cut out of the text it was given and the lengths add back up to the line. `highlight` is the way in for an application that has a highlighter of its own.

- **`renderGutter` and `renderWidget` are where the application draws its own**: a review comment, a coverage bar, a lint warning, a button for adding one. A widget is as tall as it is, and the line opposite is given the same height so the two sides stay level.

- **`DiffineTheme` is the palette as a value.** The React package declares every colour as a custom property and an application overrides the property; there is no cascade here, so the same names arrive as an object instead and `copyWith` replaces what an application means to change. It travels with the widget rather than through a global, so one comparison can be dark inside a light screen.

- **English and Korean**, through `locale`, with `strings` for an application whose words are its own or whose language is neither. Everything the colours say is said in words as well: which side a pane is, what happened to each line, how many changes there are, and what every control does.

- **No Material and no Cupertino.** Nothing in the package imports either, so a comparison sits inside a `MaterialApp`, a `CupertinoApp` or a bare `WidgetsApp` without bringing a second design system with it. The only dependency is `characters`, which is what Flutter already ships.
