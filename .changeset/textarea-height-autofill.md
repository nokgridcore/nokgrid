---
'@nokgridcore/ui': minor
---

TextArea: new `height` (number in px, or any CSS length) and `autoGrow` (grows with the content) props. The field was fixed at 84px; that stays the default, and a native `rows` now sizes it when no height is given.

Input, SearchInput, TextArea: browser autofill tints the whole field instead of a box inside the field's padding. The field box is marked with `data-nok-field`.
