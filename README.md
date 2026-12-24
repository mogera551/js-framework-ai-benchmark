# AOI — how well AI coding agents work with JavaScript frameworks

AOI measures how well AI coding agents build, change and repair applications in five
JavaScript frameworks: Angular, React, Solid, Svelte and Vue. Agents run tasks under
controlled conditions; every run leaves a trace, and the index's axes are computed from the
traces by the tools in this repository.

**Status.** Version 1.0 was adopted on 2026-12-17. Its first measurement, AOI@2026-12, is
5,600 runs at two models (claude-opus-5-5 and claude-sonnet-5-5). It mostly could not tell
the frameworks apart, since nearly every run succeeded. Version 1.1 keeps those scores and
compares one more thing on 1,000 runs of its own: how much an agent writes before its work is
right. Its runs are made and its text is written; it is not adopted yet.

## Read first

| What you want | Where it is |
|---|---|
| 1.1's comparison of the frameworks, and how far it can be trusted | [docs/AOI-1.1-publication.md](docs/AOI-1.1-publication.md) |
| The first measurement's values, and how far they can be trusted | [docs/AOI-1.0-publication.md](docs/AOI-1.0-publication.md), then [docs/AOI-0.9-publication.md](docs/AOI-0.9-publication.md) |
| The rules the values are made by | [docs/AOI-spec-1.0.md](docs/AOI-spec-1.0.md) (§15 lists what the first measurement lacks) |
| Why each rule is what it is | [docs/AOI-spec-1.0-rationale.md](docs/AOI-spec-1.0-rationale.md) |
| What is open | [docs/AOI-spec-1.0-carry-forward.md](docs/AOI-spec-1.0-carry-forward.md) and the issues |
| The text of 1.1, not adopted yet, and what it leaves open | [docs/AOI-spec-1.1.md](docs/AOI-spec-1.1.md), [docs/AOI-spec-1.1-carry-forward.md](docs/AOI-spec-1.1-carry-forward.md) |
| How 1.1 was planned and what was registered before its runs | [docs/AOI-spec-1.1-draft.md](docs/AOI-spec-1.1-draft.md), [docs/AOI-1.1-registration.md](docs/AOI-1.1-registration.md) |
| How every decision was reached | [docs/AOI-spec-0.6-consistency-audit.ja.md](docs/AOI-spec-0.6-consistency-audit.ja.md) (the audit record, in Japanese, §1 to the latest) |

The traces, the submitted trees and the task wordings of the first measurement are
published as a separate set (§2.4 of the specification), with a verifier. It is not public
yet.

## What is where

| Directory | Holds |
|---|---|
| `tasks/` | The tasks: 51 made for 1.0 and 20 that 1.1 added. Wordings, starting trees, references and negative controls. The core assertions and third wordings written for 1.1 are kept elsewhere, and each such task's `withheld.json` names them by digest |
| `catalog/` | The norm catalog, its violation examples (`catalog/examples`), the panel, and the frozen registry, harness and task objects |
| `corpus/` | The sealed documentation corpus (its seal, `manifest.json`), and the records the measurements and calibrations wrote |
| `ladder/` | The hint ladder (§2.3) |
| `schema/` | The trace, catalog and injection schemas |
| `tools/` | Every instrument: the harness, the pilot driver, the measurements, the checks, the scorer (`tools/score/`), and the tools that built 1.0's text (`tools/consolidate/`) |
| `traces/` | Synthetic conformance traces. Live runs go to `traces/runs/`, which is not committed |
| `docs/` | The specification by version, the publication, and the audit record |

## Setting up

Node 22 is what the tools run on.

```sh
npm ci                                   # the tools' own dependencies
(cd catalog/examples && npm ci)          # the frameworks the catalog examples and core sets build against
(cd catalog/examples/_v18 && npm ci)     # the older React the version pairs read
node tools/build-corpus.mjs              # fetch the documentation sites the corpus seal names
```

The documentation sites are not committed (two are CC-BY-4.0, one states no licence); the
last command fetches them at the pinned commits and checks them against the seal
([corpus/README.md](corpus/README.md)). The first measurement's traces go under
`traces/runs/` from the publication set.

## Running the tests and checks

```sh
npm test                    # every tools/test-*.mjs (35 to 50 minutes)
npm run test:quick          # without the slow ones (two to three minutes)
npm run check               # the checks of the frozen records and texts (about 10 minutes)
npm run check:quick         # without the slow ones
npm run check:publication   # 1.0's published values re-derived from traces/runs, byte for byte
```

Each prints one line per entry and, at the end, what failed and what was skipped. An entry
whose prerequisite is missing (an install, the fetched corpus, the local traces) is
reported as skipped with the reason, not as passed. `node tools/run-suite.mjs test --list`
shows what each entry needs.

## Using the tools

Every tool's usage is its leading comment, and `--help` prints it. A tool refuses an
argument it does not know and ends with status 2 before it reads or writes anything.

Three tools do not check their arguments: `tools/retrieve.mjs`, `tools/judge.mjs` and
`tools/tokenizer.mjs`. They read and print and write nothing, and they are frozen into the
version stamp by their digests, which a change would move; 1.1 keeps 1.0's identifiers for
them (audit §317). Read their leading comment before running them.

The harness and the pilot driver call the Anthropic API and spend money; nothing else
does.

## License

[MIT](LICENSE). The documentation sites the corpus is built from carry their own licences
and are not redistributed here.
