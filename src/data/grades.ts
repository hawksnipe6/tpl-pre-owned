import { GRADES } from '../lib/constants'

/**
 * One plain line per grade, shown under "How pens are graded".
 * PROVISIONAL WORDING: The Pen Lounge's seller terms list these five grades but do not define them, so these lines are a
 * generic description of each name. Replace them with The Pen Lounge's own grading standard.
 */
const NOTES: Record<(typeof GRADES)[number], string> = {
  'New Old Stock': 'Unused, from old stock.',
  Excellent: 'Lightly used, with no significant wear.',
  'Very Good': 'Used, with minor signs of wear.',
  'Fair / User': 'Used, with clear wear. A pen for writing rather than show.',
  'For Parts Only': 'Not in working order. Sold for parts or restoration.',
}

export const GRADE_NOTES = GRADES.map(grade => ({ grade, note: NOTES[grade] }))
