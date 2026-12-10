/**
 * Calculates KPI score, Behavioural score, Overall score (0-100), and Grade.
 */
function calculatePerformanceScore(ratingsWithCriteria, template) {
  let kpiWeightedSum = 0;
  let kpiWeightTotal = 0;
  let behWeightedSum = 0;
  let behWeightTotal = 0;

  for (const item of ratingsWithCriteria) {
    if (item.is_not_applicable || item.rating === null || item.rating === undefined) {
      continue;
    }

    const criteria = item.criteria;
    const normalized = (Number(item.rating) / Number(criteria.max_rating)) * 100;
    const weight = Number(criteria.weightage);

    if (criteria.category === 'KPI') {
      kpiWeightedSum += normalized * weight;
      kpiWeightTotal += weight;
    } else {
      behWeightedSum += normalized * weight;
      behWeightTotal += weight;
    }
  }

  const kpiScore = kpiWeightTotal > 0 ? Number((kpiWeightedSum / kpiWeightTotal).toFixed(2)) : 0;
  const behaviouralScore = behWeightTotal > 0 ? Number((behWeightedSum / behWeightTotal).toFixed(2)) : 0;

  const kpiSplit = Number(template.kpi_weightage) / 100;
  const behSplit = Number(template.behavioural_weightage) / 100;
  const overallScore = Number((kpiScore * kpiSplit + behaviouralScore * behSplit).toFixed(2));

  let grade = 'D';
  if (overallScore >= 90) grade = 'A+';
  else if (overallScore >= 80) grade = 'A';
  else if (overallScore >= 70) grade = 'B';
  else if (overallScore >= 60) grade = 'C';

  return {
    kpi_score: kpiScore,
    behavioural_score: behaviouralScore,
    overall_score: overallScore,
    grade,
  };
}

module.exports = { calculatePerformanceScore };

