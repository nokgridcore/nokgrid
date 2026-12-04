---
'@nokgridcore/ui': patch
---

Modal: the dialog now has `role="dialog"` and `aria-modal`, and screen readers announce it by its ModalHeader `title` unless you pass `aria-label` or `aria-labelledby`. The backdrop is hidden from assistive tech.
