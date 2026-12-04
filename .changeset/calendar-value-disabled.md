---
'@nokgridcore/ui': minor
---

Calendar: controlled `value` and `rangeValue` (plus `defaultValue`, `defaultRangeValue` and `defaultMonth`), and a controlled value set from outside scrolls its month into view. `defaultValue={null}` starts with nothing selected; today is still the default. New `minDate`, `maxDate` and `isDateDisabled` grey out days and block picking them. Days now carry a full-date `aria-label`, `aria-pressed` when selected and `aria-current="date"` for today.
