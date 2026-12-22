## Switch from a custom script

Our December 6 post on [scripts and analytics](/blog/scripts-and-analytics/) used a custom Matomo adapter. Move your settings from `statisticsConsent` to the `statistics` block and remove the old option from `createSproutsiteConfig()`. The build stops if both configurations are present.

Replace the Matomo script reference with `provider`, `url`, and `siteId` from the example. If the scope of tracking stays the same, keep `id`, `name`, and `revision` unchanged to preserve visitors’ choices. Before deleting your adapter, check whether it records any custom events you still need.
