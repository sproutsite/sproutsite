---
tone: muted
---

## Change the banner colors

The banner uses your brand colors from `colors.brand`, like the footer. To give it its own colors, add the optional `consent` group to the `colors` block in `src/content/site.yaml`:

```yaml
colors:
    consent:
        background: '#f5f7fa'
        backgroundEnd: '#e2e8f0'
        content: '#0b1f3a'
```

| Setting                 | Where it is used                                                 | When omitted                                                                                         |
| ----------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `consent.background`    | Start of the banner's background                                 | `brand.background`                                                                                   |
| `consent.backgroundEnd` | End of the banner's background                                   | `consent.background`, so the background stays one solid color; without either, `brand.backgroundEnd` |
| `consent.content`       | Text, links, icons, border and the outline of the decline button | `brand.content`                                                                                      |

Every field is optional. Without a `consent` group, the banner keeps its current look. The allow button keeps the colors of `primary`. Use quoted, opaque hex values, as everywhere in `colors`. A language file such as `site.de.yaml` inherits these colors and can override single fields.

The build checks that the text color reaches 4.5:1 against both background colors, including values inherited from `brand`. When you switch to a light background, also set a dark `content` color; otherwise the white brand text fails this check. See [your colors](/documentation/getting-started/your-website/colors/) for the other color settings.
