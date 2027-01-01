---
tone: muted
---

## When to split the archive into pages

With hundreds of articles, the HTML for the overview can get quite large. Use `pagination` to split the list so each page contains only the cards it displays.

```yaml
blog:
    pagination: 9
    loadMore: off
```

Our 22 articles would span three pages with nine, nine, and four articles respectively. The first page keeps its address, `/blog/`. Readers can use the page numbers to jump straight to `/blog/2/` or `/blog/3/`. Each page has its own canonical URL and appears in the sitemap. The RSS feed still includes every article.
