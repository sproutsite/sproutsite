## Show older articles with a button

Try it on our [blog](/blog/). Click “Show 9 more articles” once to see 18 articles. Click again to reveal the remaining four. The button then disappears.

Here’s how we set up the overview in `src/content/site.yaml`.

```yaml
blog:
    pagination: off
    loadMore: 9
```

The number you set for `loadMore` determines how many articles appear at first and how many each click reveals. The HTML already contains every article card, so search engines can follow the links and readers who disable JavaScript see the entire list right away.

If you open an older article and go back in your browser, the cards you revealed stay visible.
