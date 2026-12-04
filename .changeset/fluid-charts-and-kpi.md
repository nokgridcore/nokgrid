---
'@nokgridcore/ui': minor
---

ChartFrame and Kpi fill their container (they were fixed at 400px and 260px). The Kpi value is semibold and truncates instead of overflowing.

ChartLine and ChartBar: new `formatValue` formats axis ticks and tooltip values (e.g. currency), and the value axis widens to fit them.

Chart colours (donut, line, bar, tooltip) now accept `neutral`, `positive` and `negative` as well as 1–8.
