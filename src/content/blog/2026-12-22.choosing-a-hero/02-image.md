---
tone: muted
---

## Place a photo beside the hero text

As of 0.8.7, you can pair your chosen size with an [image beside the text](/showcase/heroes/image/). A photo shows what the page is about before visitors scroll. Save it as `_assets/workshop.jpg` in the page folder. Here’s what the page’s `hero.md` could look like.

```markdown
---
title: Workshop for Beginners
eyebrow: One-day workshop
type: big
image: ./_assets/workshop.jpg
imageAlt: Four participants working at a table with laptops and notes
---

In one day, you’ll learn the basics and apply them in short exercises. You’ll receive the materials by email afterward.
```

Set `image` and `imageAlt` together. In this example, the alt text describes what the photo shows. For a decorative backdrop like the wave on this site, use `background-image`.
