// How each variant has to be stepped through: one pass per entry, waiting that
// many milliseconds. A single pass would batch a seam shut that the code really
// has, and report the variant as clean.
export const STEPS: Record<string, number[]> = {
  '01': [0, 0],
  '02': [8, 30],
  '03': [30],
  '04': [0, 0],
  '05': [0, 0],
  '06': [40],
  '07': [0, 0],
  '08': [0, 0],
  '09': [8, 30],
  '10': [30],
  '11': [0, 0],
  '12': [0, 0],
  '13': [0, 0],
  '14': [0, 0],
  // The surplus §5.2-I s repair route promotes from: a channel message and a
  // DOM observer, both of which land one pass after the first half.
  '15': [0, 0],
  '16': [0, 0],
};
