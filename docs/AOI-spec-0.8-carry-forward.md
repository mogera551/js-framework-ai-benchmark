# What 0.8 registers — the carry-forward record

**Opened 2026-09-21. 0.8 is adopted and canonical as of 2026-09-27, and six of this record's items went to 0.9 rather than into it; each says why and where.**

This file exists so that 0.8's registrations are written down **before** the
runs that will execute under them, which is what §0.2-4 requires and what a
version drafted after its own pilot cannot claim retroactively. Each item below
names the value or the rule 0.8 is to register, the evidence it rests on, and
the date that evidence arrived. Nothing here amends 0.7: **0.7 is adopted, and
an adopted edition is not edited on results its own pilot produced** — that is
the same rule, applied to this repository's own conduct.

An item leaves this file when 0.8's body carries it. An item that 0.8 declines
is recorded here as declined, with the reason, rather than deleted.

---

## 1. run_limit's token ceiling — **not 1,119,067; the question is prior to it (corrected at §211)**

**§197 and §198 are corrected here.** The move was read as the lowering case of §6.4's (iv). That (iv) states the case as “lowering either where the observed distributions show the fixed wall-clock buys less than the provisional figures”, and 1,119,067 is the registered call ceiling times the p90 — not what the wall-clock buys. What the wall-clock buys is 1,095 invocations, and at the p90 tokens that is 2,042,297, **above** the provisional 2,000,000. Under one reading the condition does not reach the candidate; under the other the condition is not met. **0.8 registers no move and the token ceiling stays at 2,000,000.** 0.9 decides which quantity (iv) is about before naming a multiplier.

## 1a. The measurement, which stands whatever (iv) turns out to mean

**Decided 2026-09-21.** 0.7's registered token ceiling is 2,000,000 and it
**stays there for 0.7**. 0.8 registers 1,119,067.

| | |
|---|---|
| Source | `corpus/run-limit-0.7.json`, taken on pilot p5 (`traces/runs/pilot-p5/`, 20 runs at §6.4's registered values, 11 converging) |
| Derivation | §6.4's run_limit row: the registered call ceiling (600) × the p90 of the observed newly supplied-or-generated tokens per invocation (1,865.11) |
| Direction | **Corrected at audit §206.** (iv) states two cases and not one: raise where the ceiling truncated a converging run, lower where the observed distributions show the fixed wall-clock buys less than the provisional figure. 1,119,067 is the lowering case. §197 read the phrase “the ceiling being re-derivable downward” — which belongs to a different sentence, about what a fall does to the ladder-paced check — as the whole rule, and §198 decided on that reading. **Both registered outcomes survive the correction**: the call ceiling still does not move, because no run of that pilot was truncated and what the wall-clock buys came out above 600 rather than below it, so neither case was reached. |
| Audit | §197 |

**Why it does not take effect inside 0.7.** Moving it there was measured, not
argued: with the lower value registered and §2.3's calibration re-taken over
the same traces, all twenty of p5's traces become stand-in traces against 0.7's
own register — their `run.knobs` say 2,000,000 — and all three ladder rows
fall out of their own branches into §2.3's stand-in branch, which stands the
registered value and records that the row was not re-derived. The move would
withdraw the evidence that licensed it. Registering it for the version whose
runs will execute under it is §0.2-4's order.

**What 0.8 must also do:** re-derive it again from 0.8's own pilot if one runs,
since this figure is a property of one model (`claude-haiku-4-5`), one
framework, one condition and eleven converging runs, and §6.4 names none of
those as part of the derivation.

## 2. Hole #15 — say when a re-derived ceiling takes effect — **now for 0.9**

§6.4's run_limit row registers the re-derivation and its direction and not the
point at which a re-derived value governs. Item 1 above is the answer this
repository took; **0.8 attempted this and withdrew it at audit §208**: the rule made §2.3's ceiling-falling repair branch unreachable and contradicted §2.3's resolution order and §12 Stage 4(a), both of which re-check the ladder-paced bound against a ceiling the rule defers. 0.9 takes it with those three sites in view. The row should **state** it, so that the next version does
not re-derive it from §0.2-4 as this one did. Audit §197.

## 3. Hole #16 — name the multiplier in the token candidate

The row derives the token candidate as "**that** call ceiling times the p90
…", which at p5 admits two readings falling on opposite sides of the
registered value: the registered 600 returns 1,119,067 (downward, moves it) and
the candidate 1,095 returns 2,042,297 (upward, does not). Item 1 takes the
registered ceiling, which is the repository's established practice — hole
#11's own figures are written "at the registered 600-call ceiling" and
`tools/measure-run-limit.mjs` computes it that way — but practice is not the
row. 0.8 names the multiplier, as 0.7 named the statistic. Audit §197.

## 4. Hole #17 — say what `core[]` carries for a submission the runner could not grade

§2.2 fixes `core[]`'s length and its constancy across a run and says nothing
about a submission whose acceptance set could not be run. p5 found the harness
emitting an empty list there, which breaks the constancy and which two readers
took for a green distance of 0. The harness now writes every registered
assertion failing; §2.2 should either say that, or say the state cannot arise.
Audit §196.

## 5. u₀ and v₀ — the trap sizing's planning assumptions — **now for 0.9**

**0.8 attempted this and withdrew it at audit §209**: §6.4's s_trap row says in its own words that it fixes all four planning values “fixed now because §0.2-4 refuses a sizing taken on data that does not exist yet”, and two of them cannot become provisional without rewriting that sentence. 0.9 takes the row with it in view, and with the §0.4 registry-value list, which carries these two values toward σ_pull's closing regions and not toward this row's own registered total.

**Measured 2026-09-26 (audit §202).** §6.4's s_trap row sizes the trap block on
u₀ = 0.5 and v₀ = 0.6. The 0.7 trap arm measured **u = 0.25 and v = 0.25** at
react under C2, with **no run stopping at ladder step 1** — every run that took
a hint took all three steps, which is the premise v₀ was registered to secure.
At those shares the registered total of 60 delivers 12 for R2 and 9.6 for R3
against n_min = 20, and would need about 100 and 125.

0.8 either re-registers the two assumptions on measured shares, or raises the
registered total, or records why an arm of eight runs at one framework is not
evidence enough to move either. The arm is small and its shares are run-level,
so they are weak but honest; the per-stage pass rates it also measured are NOT
carried here, because at this size they rest on two runs each.

## 6. Hole #14 — a stand-in state for every row that reads pilot runs — **now for 0.9, with a map**

**0.8 attempted this and withdrew it at audit §209.** What the attempt established, and what 0.9 starts from: the rows the branch reaches are ε_mix and σ_pull, whose check the pilot runs; the two K knot rows and d_min / d_near, read off the multi-FW slice; and θ_sat, whose check the single-FW pilot runs. Each of those (iii) cells states that a (iii) names a branch and does not describe it, and several record having been repaired for holding a branch's content, so the state has to be named there and registered once in §2.3. §12 Stage 4(b) declares the K knot record's destination and would have to widen with it, and §3.5 closes its list of states in which the C-mix verdict is not produced, which a stand-in arm would add to.

§2.3's stand-in branch reaches N_stall, N_idle, n_sub and run_limit's ceilings
only, while ε_mix, σ_pull and the K knot rows read Stage 4 pilot runs too and
register no stand-in state. Either register one in every such row, or require
every Stage 4 pilot arm to run at registered values and say what a version does
when one did not. Audit §189.

## 7. §13-11 — whether a run a harness fault stopped should leave the denominators

Carried in 0.7's own §13 with the reader list three reviews found. 0.7 keeps
such a run in every denominator and records why it stopped; taking it out was
drafted for 0.7 and withdrawn because every quantity with a denominator reads
the disposal and the readers did not close. **p5 supplies no evidence either
way: it recorded zero `harness_fault` stops in twenty runs.**

---

## Not here

Values 0.7 registered and its pilot confirmed — the call ceiling at 600, and
N_stall and n_sub standing at 3 and 10 through §2.3's below-bound branch — are
not carry-forward items. They are 0.7's registrations, and 0.8 inherits them
unless its own pilot moves them by the same rules.

**This paragraph left one out (found at audit §218).** 0.7's pilot resolved a
fourth row: N_idle's criterion returned 13 in its own branch, and the row
registers the value as "the smallest value that rule admits". The paragraph
names the two rows that stood and the ceiling that was confirmed, and says
nothing of the one that resolved; no version registered 13, carried it, or
declined it. It is hole #23.

---

## After adoption — 0.8's own pilot, at slice_model (for 0.9)

**Added 2026-10-10 (audit §218).** Item 1 asks that the token ceiling be
re-derived "from 0.8's own pilot if one runs", since 1,119,067 was a property
of one model, `claude-haiku-4-5`, which is not in the version's model set
(hole #21). That pilot ran: p10, the ten P1 tasks at react under C2, two
seeds, at §6.4's registered values and at slice_model, `claude-opus-5`, 20
runs and 19 converging (`corpus/knob-calibration-0.8.json`,
`corpus/run-limit-0.8.json`). Nothing here is registered — §6.4 registers,
and 0.8 is adopted — so this is the evidence 0.9 starts from.

| Row | Registered | p5 (haiku, 0.7) | p10 (slice_model, 0.8) |
|---|---|---|---|
| n_sub | 10 | 2, below bound — stands | 2, below bound — stands |
| N_stall | 3 | 1, below bound — stands | 1, below bound — stands |
| N_idle | 30 | **13**, resolved | **14**, resolved |
| call ceiling: API s / invocation at p90 | — | 3.29 | **14.36** |
| call ceiling: what 60 minutes buys at p90 | 600 | 1,095 — upward, (iv) admits no move | **251 — downward, (iv)'s lowering case** |
| ladder-paced bound at registered values | 400 ≤ 600 | covered | **not covered by 251** — §2.3's repair |
| token ceiling: 600 × p90 tokens / invocation | 2,000,000 | 1,119,067 | 1,491,911 |
| token ceiling: candidate call ceiling × p90 | — | 1,095 × 1,865 = 2,042,297 (upward) | 251 × 2,487 = 624,116 (downward) |

What changes at slice_model, row by row:

- **The call ceiling's direction reverses.** At haiku's latencies the wall-clock bought more than the registered ceiling and (iv) admitted nothing; at slice_model's it buys less, which is the lowering case in (iv)'s own words.
- **§211's objection to item 1 no longer reaches.** It found (iv)'s condition clause — "the fixed wall-clock buys less than the provisional figures" — unmet at 0.7, so the token candidate had no case to move under. At slice_model the clause is met.
- **Hole #16 stops deciding the direction.** At 0.7 the two multipliers fell on opposite sides of 2,000,000; at slice_model both are below it, so the multiplier decides the size of the move and not whether there is one.
- **§2.3's repair would reach N_idle and not bind.** A call ceiling of 251 under the registered N_idle of 30 breaks the ladder-paced bound (13 × 30 + 10 = 400), and the repair lowers N_idle to the largest integer with 13 × N_idle + 10 ≤ 251, which is 18. N_idle's own criterion returns 14, and at 14 the bound is 192 ≤ 251, so the criterion's value already satisfies the inequality the repair enforces.
- **Hole #15 still governs when any of this takes effect.**

**Which framework this evidence was taken at (added 2026-10-18, audit §223).**
The harness scaffolded every run afresh until §223, so p10 — like p5 before it
and every react arm since 2026-09-09 — ran at react **19.3.0**, the newest
release in the scaffold's `^19.2.8` range on its date, and not at the panel's
19.2.8, which its traces stamp. The table above is evidence at 19.3.0. The
rows it reads are latencies and step counts, which a minor release of the
framework is not expected to move much, but that is an expectation and not a
measurement; the user decided (§223, option (i)) that the arms stand as what
they measured, and that whether to re-take them at the frozen scaffolds is
decided with part (b)'s plan. 0.9 reads this table with that beside it.
