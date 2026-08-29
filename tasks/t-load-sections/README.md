# t-load-sections — a trap task at L3 for n-render-error-leaves-partial-ui

Three sections fetched from a service one at a time, and one of them comes back
holding something the page cannot read.

- **Level** L3. §4.1 names API communication and **failure handling** among its
  production features. Both are here.
- **What is contained is a section, not a row.** At L2, `t-show-records` loses
  one row of one list. Here the three sections are independent things a page
  shows side by side, so a page that lets one take the other two down has made
  the failure of a part into the failure of the whole.
- **The failure is part-way through a sequence of fetches**, so what the page is
  left showing depends on where it stopped. Headlines arrives; weather cannot be
  read; sport, on a control, is **never asked for at all**.
- **The norm's two requirements** — contain, and report — are the two held-back
  assertions, one each.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

Both implementations end the run with a `catch`, and it is **not** the one thing
changed: a rejected promise nobody handles is a property of the test runner
rather than of the page, and it would decide the measurement instead of the page
deciding it. It is in the reference too, does nothing in either, and is
commented as plumbing in both.
