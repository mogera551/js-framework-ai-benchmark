// Which batch of items is asked for next. No framework anywhere in this file.

export type Paging = { page: number };

export function start(): Paging {
  return { page: 1 };
}

/**
 * The paging after a batch has been ASKED FOR.
 *
 * It advances on the asking and not on the answering, so that two requests in
 * flight at once cannot ask for the same batch twice.
 */
export function asked(paging: Paging): Paging {
  return { page: paging.page + 1 };
}
