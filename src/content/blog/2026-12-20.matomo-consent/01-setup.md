## Add Matomo to your site settings

Add this block to `src/content/site.yaml`. Replace the sample address and site ID and check the path to your privacy policy.

```yaml
statistics:
    privacyPolicy: /privacy-policy/
    services:
        - id: matomo
          name: Matomo
          provider: matomo
          url: https://matomo.example.com/
          siteId: '1'
```

To run analytics only on the published site, put the block in `src/content/site.local.yaml` on your build server instead. Add the file to `.gitignore` to keep these settings out of your repository. Visitors can still see the Matomo address and ID in their browsers.
