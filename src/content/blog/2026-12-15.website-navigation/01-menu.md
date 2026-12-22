## Group two subjects under one menu

Since 0.7.7, you can group related links in a [dropdown menu](/showcase/navigation/). Here’s how the school could set up navigation in `src/content/site.yaml`.

```yaml
header:
    links:
        - type: menu
          label: Workshops
          links:
              - label: Photography
                href: /workshops/photography/
              - label: Video
                href: /workshops/video/
breadcrumbs:
    enabled: true
```

Add the menu item to your existing `header.links` list and adjust the paths. Selecting “Workshops” opens the menu. To give visitors direct access to the workshop overview, add it as the first link in the menu.
