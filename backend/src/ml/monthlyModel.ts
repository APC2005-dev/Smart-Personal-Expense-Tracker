// backend/src/ml/monthlyModel.ts
import model from '../../ml/linear_monthly_model.json' assert { type: 'json' };

type ModelJson = {
  coef: number[];
  intercept: number;
  feature_order: string[];
  min_cut_day: number;   // from training (e.g. 7)
};

const m = model as ModelJson;

export function predictMonthlyTotal(
  cutDay: number,
  cumToDate: number,
  daysInMonth: number
) {
  // 1) Simple, intuitive baseline
  const safeDay = Math.max(cutDay, 1);
  const avgPerDay = cumToDate / safeDay;
  const naive = avgPerDay * daysInMonth;

  // 2) If we have very little data, just return naive
  if (cutDay < m.min_cut_day) {
    return Math.max(naive, cumToDate);
  }

  // 3) Linear regression prediction
  const [wCut, wCum] = m.coef;
  const lrRaw = wCut * cutDay + wCum * cumToDate + m.intercept;

  // 4) Blend both to avoid crazy jumps
  const blended = 0.5 * naive + 0.5 * lrRaw;

  // 5) Never predict less than already spent
  return Math.max(blended, cumToDate);
}
