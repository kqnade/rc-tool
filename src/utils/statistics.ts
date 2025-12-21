/**
 * Calculates the Average of N (e.g., AO5, AO12).
 * 
 * Rules:
 * 1. Take the last N times.
 * 2. Remove the best and worst times.
 * 3. Calculate the mean of the remaining N-2 times.
 * 
 * DNF Handling:
 * - If there is 1 DNF, it counts as the worst time.
 * - If there are more than 1 DNF, the average is DNF.
 * 
 * @param times Array of times in milliseconds. null represents DNF.
 * @param size The size of the average (e.g., 5 or 12).
 * @returns The average in milliseconds, or null if DNF or insufficient times.
 */
export const calculateAverage = (times: (number | null)[], size: number): number | null => {
  if (times.length < size) return null;

  const subset = times.slice(-size);
  const dnfs = subset.filter(t => t === null).length;

  if (dnfs > 1) return null; // More than 1 DNF results in DNF

  const validTimes = subset.filter((t): t is number => t !== null);

  if (dnfs === 1) {
    // If 1 DNF, it is the worst time. We remove it (by not including it in validTimes)
    // and we remove the best time from validTimes.
    const min = Math.min(...validTimes);
    const sum = validTimes.reduce((a, b) => a + b, 0) - min;
    return Math.round(sum / (size - 2));
  } else {
    // No DNFs. Remove best and worst.
    const min = Math.min(...validTimes);
    const max = Math.max(...validTimes);
    const sum = validTimes.reduce((a, b) => a + b, 0) - min - max;
    return Math.round(sum / (size - 2));
  }
};

export const calculateAO5 = (times: (number | null)[]): number | null => calculateAverage(times, 5);
export const calculateAO12 = (times: (number | null)[]): number | null => calculateAverage(times, 12);
