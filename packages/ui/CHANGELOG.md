# @nokgridcore/ui

## 0.4.0

**Check your Selects when upgrading.** The value and placeholder text follow `size` now (`body-sm`, `body-md`, `body-lg`) instead of 14px at every size, so `md` and `lg` Selects may show larger text.

### Minor Changes

- 67c9cab: Select: the menu portals into the closest dialog so it works under modal focus traps, positions correctly inside translated containers, honours `aria-invalid`, sizes the value text with `size`, and adds `renderValue` to customise the trigger's value.

### Patch Changes

- e8c20dc: ChartLine: x-axis labels thin out on long series so they don't overlap, and repeated category labels no longer collide as React keys.
- 538c625: Modal: the dialog now has `role="dialog"` and `aria-modal`, and screen readers announce it by its ModalHeader `title` unless you pass `aria-label` or `aria-labelledby`. The backdrop is hidden from assistive tech.
- 3380673: Sidebar: a SidebarHeader with `showChevron={false}` keeps the workspace switcher chevron hidden on hover.

## 0.3.0

**Check your layouts when upgrading.** TopBar no longer shows NokGrid's logo and product name by default (pass `logo` and `productName`). Sidebar fills its parent's height instead of a fixed 720px, so give its parent a height. ChartFrame and Kpi fill their container's width instead of 400px and 260px.

### Minor Changes

- ea191e3: Calendar: controlled `value` and `rangeValue` (plus `defaultValue`, `defaultRangeValue` and `defaultMonth`), and a controlled value set from outside scrolls its month into view. `defaultValue={null}` starts with nothing selected; today is still the default. New `minDate`, `maxDate` and `isDateDisabled` grey out days and block picking them. Days now carry a full-date `aria-label`, `aria-pressed` when selected and `aria-current="date"` for today.
- 32bfc42: New Drawer: a panel that slides in from the start or end edge over a backdrop. It traps focus, closes on Escape or a backdrop click (`dismissible`), locks page scroll, returns focus to whatever opened it, and skips the animation under reduced motion. Holds a Sidebar for mobile navigation, or any other content.
- a943ccd: ChartFrame and Kpi fill their container (they were fixed at 400px and 260px). The Kpi value is semibold and truncates instead of overflowing.

  ChartLine and ChartBar: new `formatValue` formats axis ticks and tooltip values (e.g. currency), and the value axis widens to fit them.

  Chart colours (donut, line, bar, tooltip) now accept `neutral`, `positive` and `negative` as well as 1–8.

- e938133: Input: `revealable` adds an eye button that shows and hides a password field's value, and `onTrailingIconClick` (with `trailingIconLabel`) turns the trailing icon into a button, e.g. for copy or clear.
- c2148d4: Select: keyboard support (arrow keys, Home/End, Enter/Space, Escape, Tab, type to jump), `aria-activedescendant` on the trigger, and options are no longer Tab stops. New `value`/`defaultValue`/`onValueChange`, matched against a new `value` prop on Option; the index props still work. The menu scrolls past `maxMenuHeight` (default 280px) and keeps the highlighted option in view.
- 4829dc5: Sidebar: fills its parent's height (was a fixed 720px) and reads its background from `--nok-sidebar-background`, falling back to the surface colour. SidebarContent no longer scrolls sideways.

  SidebarHeader: `logo` takes any node (an image or SVG) as well as an icon name, a new `trailing` slot replaces the collapse trigger (e.g. a close button in a drawer), the trigger sets `aria-expanded`, and the collapsed badge has a visible icon, a hairline border and a stronger shadow so it stands out over the top bar.

  SidebarFooter: new `profileInitials`, shown when there's no `profileImage`.

  New SidebarSubgroup: a sidebar item that expands to show nested items, with an animated open/close and a rotating chevron.

  MenuItem: `href` renders a link (pass `as` for a router link), with `aria-current` when active and no `menuitem` role or extra tab stop (inside a Menu it keeps the `menuitem` role). New `nested` indents an item under a subgroup.

  TopBar: no longer shows NokGrid's own logo and product name by default. New `sidebarExpanded` sets `aria-expanded` on the toggle, and `searchProps` passes value/onChange to the search field.

  BreadcrumbItem: `href` (or `as`) renders the item as a link.

- fdda5fb: TextArea: new `height` (number in px, or any CSS length) and `autoGrow` (grows with the content) props. The field was fixed at 84px; that stays the default, and a native `rows` now sizes it when no height is given.

  Input, SearchInput, TextArea: browser autofill tints the whole field instead of a box inside the field's padding. The field box is marked with `data-nok-field`.

### Patch Changes

- f03fccc: Badge: the dot now follows the badge's text colour. In tinted badges it showed white for every variant except neutral, because the dot picked up the filled badge's white text and painted itself with `currentColor`.

  Button: the press and release animation is smoother (200ms with a soft ease-out, was 150ms with the default ease-out, which felt abrupt).

- b6b9bc0: Button: the primary label now uses `action-primary-text` instead of white, disabled included, so themes whose primary is light (like a dark mode) keep readable labels.

## 0.2.0

### Minor Changes

- f470d84: - Dark-mode typography tokens now apply (fixed in `@nokgridcore/tokens`).
  - README: theming the components with your own brand via `@nokgridcore/cli`, and a link to the Storybook.

### Patch Changes

- Updated dependencies [f470d84]
  - @nokgridcore/tokens@0.2.0
