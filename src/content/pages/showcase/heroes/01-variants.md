## Three hero variants

- [Compact hero (`small`)](/showcase/hero/small/) – For content pages where the next section should come into view quickly. `small` is the default.
- [Large hero (`big`)](/showcase/hero/big/) – For homepages and topic introductions. On wide screens it adds space above the title.
- [Fullscreen hero (`fullscreen`)](/showcase/hero/) – For landing pages. The navigation and hero fill the first screen. The hero grows with longer content.

### What you can configure

| Setting                                             | Effect                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `type`                                              | Chooses the size in the default theme.                                                      |
| `title`, `titleHighlight`                           | Set the visible H1 and optionally highlight part of the title.                              |
| `eyebrow`, `claim`, `tagline`                       | Add a line above the title, a statement below it, and a short line after the actions.       |
| Markdown below the frontmatter                      | Provides the introduction.                                                                  |
| `actions`                                           | Adds up to two linked buttons with a `primary` or `secondary` variant.                      |
| `tone`, `classes`                                   | Choose the `default`, `muted`, or `brand` tone and set page-specific theme classes.         |
| `background-image`                                  | Inherits the image from `site.yaml`. A path replaces it for this page, and `null` hides it. |
| `background-position`, `background-position-mobile` | Set the image crop on wide and narrow screens.                                              |

The [hero guide](/documentation/getting-started/your-website/hero/) explains global settings and page overrides. The [content reference](/documentation/content/) lists all fields.

[Back to the showcase](/showcase/)
