---
tone:
    odd: default
    even: muted
---

## Create a website with one prompt

The [homepage](/) offers prompts that let your agent set up a complete website. Start the agent in the folder where the new website should go. These tips help the setup run smoothly.

### Before you start

Connect the Sproutsite MCP server for all your projects. The new website brings its own MCP settings, but the agent reads them only when it is started inside the website folder.

For Claude Code:

```sh
claude mcp add --transport http --scope user sproutsite https://mcp.sproutsite.dev/mcp
```

For Codex:

```sh
codex mcp add sproutsite --url https://mcp.sproutsite.dev/mcp
```

To connect the server for one Codex session only, start Codex like this:

```sh
codex -c 'mcp_servers.sproutsite.url="https://mcp.sproutsite.dev/mcp"'
```

Codex runs commands in a sandbox that can block network access. `npm create sproutsite@latest` needs it to download packages. If the setup stops for this reason, allow network access as described in the [Codex sandbox documentation](https://learn.chatgpt.com/docs/sandboxing).

### After the setup

For further work, start the agent again inside the new website folder. Claude Code asks once whether it may use the MCP server from `.mcp.json`. Codex reads `.codex/config.toml` only in projects you have marked as trusted.

### Check where Sproutsite comes from

Your website should install Sproutsite from npm, so that `npm update` brings tested new versions. Open `package.json`: under `dependencies`, `sproutsite` should show a version range such as `"~0.7.4"`. A value starting with `github:`, `git+` or `file:` means the agent used another source. Ask it to replace the entry with the published version from npm and to run `npm install`.
