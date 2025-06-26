
export const calculateDateRanges = (period: 'week' | 'month' | 'year') => {
  const now = new Date();
  let currentStart: Date, currentEnd: Date, previousStart: Date, previousEnd: Date;

  switch (period) {
    case 'week':
      currentEnd = now;
      currentStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      previousEnd = new Date(currentStart.getTime() - 1);
      previousStart = new Date(previousEnd.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      currentEnd = now;
      currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
      previousEnd = new Date(currentStart.getTime() - 1);
      previousStart = new Date(previousEnd.getFullYear(), previousEnd.getMonth(), 1);
      break;
    case 'year':
      currentEnd = now;
      currentStart = new Date(now.getFullYear(), 0, 1);
      previousEnd = new Date(currentStart.getTime() - 1);
      previousStart = new Date(previousEnd.getFullYear(), 0, 1);
      break;
  }

  return { currentStart, currentEnd, previousStart, previousEnd };
};

export const calculateChange = (current: number, previous: number): { changePercentage: number; status: 'positive' | 'negative' | 'neutral' } => {
  if (previous === 0) {
    return { changePercentage: current > 0 ? 100 : 0, status: current > 0 ? 'positive' : 'neutral' };
  }
  const change = ((current - previous) / previous) * 100;
  return {
    changePercentage: Math.round(change * 100) / 100,
    status: change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'
  };
};
