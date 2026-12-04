---
'@nokgridcore/ui': minor
---

Sidebar: fills its parent's height (was a fixed 720px) and reads its background from `--nok-sidebar-background`, falling back to the surface colour. SidebarContent no longer scrolls sideways.

SidebarHeader: `logo` takes any node (an image or SVG) as well as an icon name, a new `trailing` slot replaces the collapse trigger (e.g. a close button in a drawer), the trigger sets `aria-expanded`, and the collapsed badge has a visible icon, a hairline border and a stronger shadow so it stands out over the top bar.

SidebarFooter: new `profileInitials`, shown when there's no `profileImage`.

New SidebarSubgroup: a sidebar item that expands to show nested items, with an animated open/close and a rotating chevron.

MenuItem: `href` renders a link (pass `as` for a router link), with `aria-current` when active and no `menuitem` role or extra tab stop (inside a Menu it keeps the `menuitem` role). New `nested` indents an item under a subgroup.

TopBar: no longer shows NokGrid's own logo and product name by default. New `sidebarExpanded` sets `aria-expanded` on the toggle, and `searchProps` passes value/onChange to the search field.

BreadcrumbItem: `href` (or `as`) renders the item as a link.
