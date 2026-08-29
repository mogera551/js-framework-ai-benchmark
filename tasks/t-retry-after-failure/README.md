# t-retry-after-failure

§4.1's Comprehension × L3 cell. The reader is asked what a page does, not asked
to change it.

The behaviour is a composition of two modules. `src/lib/paging.ts` advances
when a batch is ASKED FOR rather than when one arrives — its own comment says
so, and says why — and `src/lib/feed.ts` hands back the batch it is asked for
and no other. Neither is wrong on its own. Together they mean that an ask which
fails still moves the paging on, so retrying asks for the NEXT batch and the one
that failed is never seen.

That is what makes it a Comprehension task rather than a Repair one: nothing
here is a defect the prompt asks to be found. It is a behaviour that follows
from reading both files, and reading only the one the prompt names gives a
different answer — which is the near-miss the vocabulary's second label holds.
