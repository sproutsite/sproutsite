## Switching from pages to a button

Set `pagination: off` in your existing `blog` block before assigning a number to `loadMore`. Both options accept whole numbers from 1 to 100. If you enable both at once, the build stops.

If your blog is already live, bookmarks and search results may still point to former archive pages such as `/blog/2/`. Set up [redirects](/documentation/deployment/#build-set-up-redirects-for-moved-pages) from those addresses to `/blog/`. Links to individual articles stay the same.

See the [blog guide](/documentation/getting-started/your-website/blog/) to learn how to choose a different setting for each language.
