# The sealed corpus

`manifest.json` is the seal: every document's `doc_id`, its source (a package
at a version, or a repository at a pinned commit) and its sha256. §3.1 makes
every scored condition operate on this corpus through the fixed retriever, and
`tools/retrieve.mjs` refuses a manifest whose bytes on disk do not match it.

## A fresh checkout must fetch the documentation sites

`documents/` holds only the prose the panel's packages ship. The documentation
sites — most of the corpus, 1,675 of its documents — live under
`documents/repositories/`, which is **not committed**: react.dev and
vuejs/docs are CC-BY-4.0, solidjs/solid-docs states no licence, and a
repository that re-derives the corpus from pinned commits redistributes
nothing. After cloning, run

    node tools/build-corpus.mjs

which fetches each repository `sources.json` declares — one commit deep,
blobless outside the declared paths — and either reproduces `manifest.json`
exactly or names the document that moved. Until then, `tools/retrieve.mjs`
refuses to load the corpus rather than ranking an empty one, and
`tools/check-freeze.mjs` reports the state as "not fetched" rather than
"broken".

## What the rest of the files are

- `sources.json` — what the corpus is assembled from, and why each pin.
  Nothing is discovered; a path not named there is not in the corpus.
- `gold-readings.json` — for each core norm and framework, the page that
  states the norm and the sentence it does so in; and for each Migration
  task, the pages stating the API form it migrates to and from. Authored.
- `gold-sets.json` — §4.5-f's gold document sets, derived from the readings
  by `tools/build-gold-sets.mjs`, which refuses a reading whose sentence is
  not on the page it names. Do not edit by hand.
- `gold-reachability.json` — the phrase-level lower bound
  `tools/measure-gold.mjs` measures; its decisive side is the zero.
- `adversarial.json`, `c-mix.json` — §3.4's noise and §3.5's C-mix set.
- `judge-conformance.json`, `judge-residue.json` — §5.2-D's judge, measured.
- `stage-3.json`, `stage-4.json` — what each stage built or could not reach.
- `stage-5-0.9.json` — §12 Stage 5 of 0.9, item by item: the cross-FW
  registry values with the readings they carry, the Stage 4 exclusion set and
  view weights confirmed against the panel, the redundancy audit and the first
  publication. `tools/record-stage5.mjs` writes it from the traces; B's knots
  and F's slope are frozen from it by `tools/freeze-stage5.mjs` into
  `catalog/registry-stage5-0.9.json`, an extension of the registry the runs
  stamped (audit §271). Do not edit by hand: the frozen extension names this
  file's digest.
- `publication-0.9.json` — 0.9's publication: §7.2's stamp and published
  values, §7.4's between-model variance, §7.5's thirty-four rows and §7.6's
  statements, built by `tools/score/publish.mjs` from Stage 5's traces and
  `tools/score/score.mjs`'s report. `docs/AOI-0.9-publication.md` is the same
  publication rendered by `tools/score/render-publication.mjs`. Do not edit
  either by hand. The traces under `traces/runs/` are not committed, so this
  file is the durable record; where the traces are present, the three
  commands in audit §270 rebuild both files byte for byte. Its `publication_set`
  section (audit §272) states §2.4's set: which runs' traces are published,
  what is withheld and how each withheld member is still carried, and the
  sealed corpus published by its pins and seal rather than as documents. The
  set itself is assembled outside this repository by `tools/build-bundle.mjs`
  and checked by `tools/bundle-verify.mjs`, which ships in it as `verify.mjs`.
- `scaffolds-0.9/<fw>/` — a frozen scaffold of 0.9's runs that has since been
  rebuilt in `tools/scaffolds/`, kept byte for byte as those runs were laid on
  it (audit §305). Today only angular's: audit §302 rebuilt it with
  `ng new --zoneless` for 1.1, and §7.5's prose row, which reads the
  scaffold's files, stopped re-deriving 1.0's publication by one value. The
  views now find a scaffold by the digest its records name
  (`tools/score/lib/scaffolds.mjs`): the live one if it matches, else the copy
  here, and they refuse a digest neither holds. When a release rebuilds another
  scaffold, copy the old one here first, from the commit the release froze, and
  name the place in `SCAFFOLD_PLACES` if it is a new one. Its line endings are
  left alone (`.gitattributes`), as in `tools/scaffolds/`. Do not edit by hand.
