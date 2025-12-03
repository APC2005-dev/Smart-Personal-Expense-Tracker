export type DayAmount = { day: number; amount: number };

export function weightedMovingAveragePredictMonth(
  daily: DayAmount[],
  daysInMonth: number
) {
  if (daily.length < 6) return { ready: false, predictedTotal: null };

  const sorted = [...daily].sort((a,b) => a.day - b.day);
  const weights = sorted.map((_, i) => i + 1);
  const wsum = sorted.reduce((acc, d, i) => acc + d.amount * weights[i], 0);
  const wden = weights.reduce((a, b) => a + b, 0);
  const weightedDailyAvg = wsum / wden;

  const predictedTotal = weightedDailyAvg * daysInMonth;
  const spentSoFar = sorted.reduce((acc, d) => acc + d.amount, 0);

  return {
    ready: true,
    weightedDailyAvg,
    spentSoFar,
    predictedTotal,
  };
}