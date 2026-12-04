---
'@nokgridcore/ui': patch
---

Badge: the dot now follows the badge's text colour. In tinted badges it showed white for every variant except neutral, because the dot picked up the filled badge's white text and painted itself with `currentColor`.

Button: the press and release animation is smoother (200ms with a soft ease-out, was 150ms with the default ease-out, which felt abrupt).
