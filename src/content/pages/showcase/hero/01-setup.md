## Configure the hero

The hero above uses `type: fullscreen` in its `hero.md` and inherits the site's wave background. Short content is centered vertically below the navigation. Longer content extends the hero so the text and button remain reachable.

```markdown
---
title: Fullscreen hero
eyebrow: Showcase
type: fullscreen
tone: brand
actions:
    - label: View the configuration
      href: '#01-setup-configure-the-hero'
      variant: primary
---

Use the full opening screen for a landing page introduction, a background image, and a clear next action.
```

For a shorter opening, use `type: small` or `type: big`. See [how to choose a size and background](/documentation/getting-started/your-website/hero/).
