---
'@nokgridcore/ui': minor
---

Select: keyboard support (arrow keys, Home/End, Enter/Space, Escape, Tab, type to jump), `aria-activedescendant` on the trigger, and options are no longer Tab stops. New `value`/`defaultValue`/`onValueChange`, matched against a new `value` prop on Option; the index props still work. The menu scrolls past `maxMenuHeight` (default 280px) and keeps the highlighted option in view.
