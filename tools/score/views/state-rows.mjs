// §7.5 rows 0.9 publishes as states rather than values (the user's decisions of
// 2026-12-13): the equivalence-class entropy (L820), the judged-instrument
// agreement (L828), the micro API-error rates (L831) and the D condition set (L843).
import { state, FRAMEWORKS } from './common.mjs';

export function equivalenceEntropy() {
  return {
    row: 'Equivalence-class entropy', line: 820,
    grain: 'per framework',
    value: state('notMeasured', 'the classes are formed by the D judge, the instrument D is demoted for at 0.9 (its out-of-class class cannot be validated, §4.5-d), and a figure from an unvalidated instrument is not published (the user\'s decision of 2026-12-13)'),
  };
}

export function judgedAgreement() {
  const unmeasured = (why) => state('notMeasured', why);
  return {
    row: 'Judged-instrument agreement', line: 828,
    grain: 'per procedure, with the N it was measured on',
    readings: ['an unmeasured agreement is not one at or above κ_R (the reading kappa_R_unmeasured, audit §250, carry-forward 6): each procedure is published as not measured, with what the version did on that ground'],
    procedures: {
      '(1) R4 / R5 blinded double judgment (§5.2-R)': { kappa: unmeasured('no second judge was run at 0.9'), consequence: 'R\'s stage configuration is the floor {R1, R2–5}, and the merged stage\'s rates carry agreement-short (the R per-stage and per-norm detail row)' },
      '(2) runtime-diagnosis route\'s message sets (§5.2-I)': { kappa: unmeasured('no second judge was run at 0.9'), consequence: 'the runtime route is unsettled for the version, and I is comparable within the version only (§7.6)' },
      '(3) out-of-class candidate pool (§4.5-d)': { kappa: unmeasured('no out-of-class pair was built: the class was declared not measurable for every pool task'), consequence: 'D is demoted for every framework' },
      '(4) borrowed / invented classifier (§6.2)': { kappa: unmeasured('no classifier exists at 0.9'), consequence: 'F\'s classes contribute 0 (the reading f_zero)' },
      '(5) T\'s version-mixing classifier (§5.2-T)': { kappa: unmeasured('no second judge was run at 0.9'), consequence: 'the version-mixing view was dropped and T is scored from the migration success rate alone (§5.2-T)' },
    },
  };
}

export function microApiErrors() {
  return {
    row: 'Micro API-error rates', line: 831,
    grain: 'per API and framework, for both F classes; the C3 macro rates; per framework the share of the F deduction resting on the trap cells',
    readings: ['F is published as 0: each class is below κ_R and contributes 0 to the deduction (the reading f_zero)'],
    rates: state('notMeasured', 'no borrowed / invented classifier exists at 0.9, so no API-error rate was measured'),
    c3_macro_rates: state('notMeasured', 'no classifier exists at 0.9'),
    f_deduction: { value: 0, label: 'measured by the reading f_zero: each class below κ_R contributes 0' },
    f_trap_share: Object.fromEntries(FRAMEWORKS.map((fw) => [fw, state('notApplicable', 'the F deduction is 0, so no part of it rests on the trap cells')])),
  };
}

export function dConditionSet() {
  return {
    row: 'D condition set', line: 843,
    grain: 'per framework',
    frameworks: Object.fromEntries(FRAMEWORKS.map((fw) => [fw, state('notApplicable', 'D is demoted for every framework at 0.9 (§4.5-d: the out-of-class class declared not measurable), so D was estimated on no condition; the Generation green counts per condition are the submission and green rates row\'s')])),
  };
}
