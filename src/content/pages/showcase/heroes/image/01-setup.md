## Configure the hero

Set `image` to a local image next to your content and describe it in `imageAlt`. From a width of 64rem, the image appears beside the text; on smaller screens, it follows below the text. Astro optimizes the image and delivers a suitable size for each screen.

```markdown
---
title: IT support for small offices
eyebrow: Northfield IT
type: big
tone: brand
image: ../_assets/hero-image-services.png
imageAlt: Three service cards with checkmarks on a white platform, the middle card marked with a star.
actions:
    - label: Book a first call
      href: '#setup-configure-the-hero'
      variant: primary
    - label: Compare variants
      href: /showcase/heroes/
      variant: secondary
---

We set up your devices, keep backups running and answer questions on the same day. One fixed monthly price for up to 25 workstations.
```

`image` and `imageAlt` belong together; the check reports an error when one of them is missing. The image is part of the content, so `imageAlt` describes what it shows. For a purely decorative background, use `background-image` instead.

[All hero variants](/showcase/heroes/)
