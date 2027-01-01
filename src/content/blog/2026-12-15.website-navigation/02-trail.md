---
tone: muted
---

## From a subpage back to the overview

With `breadcrumbs.enabled`, links to parent pages appear above the page title. The page hierarchy determines which links appear. Adding a menu item alone won’t create a page. For “Photography” to appear in the trail, the `workshops/photography/` folder needs its own `page.yaml`.

If the page is called “Photography Workshops for Beginners and Advanced Students,” set `breadcrumb: Photography` in that file. The page keeps its full title. Sproutsite also publishes the visible [breadcrumb trail](/showcase/breadcrumbs/) as `BreadcrumbList` structured data for search engines.
