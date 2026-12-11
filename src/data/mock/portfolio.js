import { portfolioTotal } from "./tokens";

// DEMO DATA ONLY. The last point always equals the current total.
const series = (labels, factors) =>
  labels.map((label, i) => ({ label, value: Math.round(portfolioTotal * factors[i]) }));

export const portfolio = {
  "7D": series(
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    [0.93, 0.945, 0.935, 0.96, 0.975, 0.99, 1]
  ),
  "30D": series(["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Now"], [0.88, 0.91, 0.9, 0.96, 1]),
};