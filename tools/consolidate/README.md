# Splitting a section of specification 0.9

How step 1 of `docs/AOI-spec-1.0-draft.md` is done, for whoever splits a section
and whoever collates it. The decisions are in audit §274–§278.

0.9 (`docs/AOI-spec-0.9.md`) is never edited. Its content goes to three files:

| File | What it holds | Binding |
|---|---|---|
| `docs/AOI-spec-0.9-consolidated.md` | the normative text | yes: it means what 0.9 means |
| `docs/AOI-spec-0.9-rationale.md` | why the rules exist | no |
| `docs/AOI-spec-0.9-editing.md` | rules for writing and revising the document, 0.9's words | on editors only |

0.9's narration of its own revisions goes to none of them. 0.9 keeps it.

## What each clause is

Sort 0.9 clause by clause. One sentence often holds three kinds.

1. **Normative — stays.** It does any of these:
   - defines, requires, permits, forbids;
   - registers a value, a name or a count;
   - states a branch, condition, exception, scope or constraint;
   - says which section or row owns what;
   - states a property that decides an outcome, or what something "is not".
2. **Rationale — to the rationale file.** Why the rule exists, what goes wrong
   without it, an example, a rejected alternative.
3. **History — dropped.** What an earlier form said; that something was wrong,
   withdrawn, corrected, moved or missing; which revision changed what; what other
   sections used to say; why a sentence is worded or placed as it is. "(0.9)",
   "at this revision" and "now" in the sense of "since the change" are history.
4. **Document discipline.**
   - A clause that states a rule for writing the document goes to the editing
     file, word for word.
   - A clause that only applies such a rule at its own site is dropped: "named
     rather than restated here", "that count is the thing a check is run
     against", "the digits are not written out, being stale at a revision".
   - What it applies to stays: the count, the name, the ownership.

**When unsure, the clause stays in the normative file.**

## Cut, do not paraphrase

Keep 0.9's words and 0.9's order. Cut the history clause out of the sentence and
join what is left with the least glue that makes it a sentence. Paragraphs may be
split, and a long enumeration may become a list.

Every one of these happened, and each changed the meaning:

- A list gained a count 0.9 does not state ("three classes").
- "Its readers stand on this definition" became a closed list of readers.
- A rule about this row became a claim about what other sections do.
- A cut left "them", "that", "it" or "this column" pointing at another noun.
- "X, and not because of Y" lost its second half, and Y then read as the reason.
- A reason that stood under "since" became a free sentence and read as a scope.
- A general rule looked like a summary and was moved out. It was the only rule
  covering a case ("closed where the condition or the axis depends on it and open
  — but measured — where neither does").
- A clause in a history sentence was a live claim: "the branch is not §10-1's,
  whose senders are …".

From the first sections split by one writer and read by another (audit §279):

- "The third was folded into the second": replacing "the second" with a noun made
  it broader than what stood there. Name the thing 0.9 names.
- A reason went to the rationale file and the sentence it supported stayed, so
  the sentence no longer said why it was there. Keep the link ("the difference is
  in what rests on it") with the sentence.
- A digit stayed and the clause saying what the digit is ("a derivation and not
  a second registration") went. That clause is about content that stays.
- History put into the present tense became a false claim about the current rule.
  In the rationale file, write what would happen without the rule as it is now.
- A phrase another row quotes word for word went to the rationale file. Search
  0.9 for the section's distinctive phrases, in quotation marks and out.

## What other sections rely on

A clause another section cites by name stays in the normative file **even when it
reads as a reason**. Before splitting, list the citations:

    node tools/consolidate/pointers.mjs 7.1            # a section
    node tools/consolidate/pointers.mjs --row h_min    # a row of §6.4

The section form lists "§7.1's <phrase>" and mentions near a citing word. It
misses others, so also search 0.9 for the section's number and for the terms the
section defines. Examples that were missed at first: "at §6.3's stated price",
"the inversion §3.1's removal exists to close", "for the reason §3.6 and §5.2-I
both give".

## Contradictions

Where 0.9 contradicts itself, keep both statements as they are and report the
pair. Do not resolve it. They are collected in
`docs/AOI-spec-0.9-contradictions.md`, both statements quoted.

## Form

- Headings stay as they are, word for word. The title, number and order are used
  by tools.
- Text is Markdown, LF line ends. A table row is one line, with `\|` inside a
  cell as 0.9 has it. A row keeps its number of cells.
- In §6.4 each row keeps its name cell, the numbers of its value cell, and its
  `**(ii)**`, `**(iii)**` and `**(iv)**` markers in 0.9's order.
- Bold is kept for a term where it is defined, for a rule's leading words where
  that helps a reader, and for markers. Bold that marked a revised clause goes.
- In the rationale file, reasons sit under 0.9's heading, each opening with a bold
  label. Keep 0.9's words as far as a reason can stand alone.
- Nothing in either file says what 0.9 "used to" say.

## Checks

    node tools/check-consolidation.mjs              # all three files
    node tools/consolidate/compare-registry.mjs     # §6.4, row by row

§6.4 holds three cuts inside a name cell and seven numbers of an earlier value that
left a value cell. Each is allowed by name, so anything else of the kind still
fails. The whole command, as it passes at audit §281:

    node tools/consolidate/compare-registry.mjs \
      --cut-name "a_uniq / N_syn: — **N_syn had stood in the value cell with no place in the row's name, which is where §12 quotes it from**" \
      --cut-name "s_trap: — **the model factor is written because §10 costs the panel per framework × model and n_min's row states its own unit that way, while this row's own arithmetic computes at that unit and its heading named only two of the three**" \
      --cut-name "n_FW / n_model: (0.9)" \
      --allow "a_uniq / N_syn:0.7" --allow "N_idle:0.8" --allow "N_idle:30" \
      --allow "run_limit:0.9" --allow "run_limit:0.8" \
      --allow "run_limit:2,000,000" --allow "run_limit:0"

They catch what a machine can decide: headings, invented references, history
phrases, broken quotations, moved values and markers. They do not read meaning. A
reviewer who did not do the split reads 0.9's text against the two files and
reports what was lost, changed, added or filed in the wrong place. Every finding
is answered: the text is fixed, or the finding is logged with the reason it
stands.

`land.mjs` puts a finished section into the three files. `extract-review.mjs` cuts the reviewer's files, `relines.mjs` applies a patch by
the opening words of a line, `revert.mjs` puts 0.9's text back for a section.
