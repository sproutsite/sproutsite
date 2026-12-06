---
tone:
    odd: default
    even: muted
---

## Connect the Sproutsite MCP server

The Sproutsite MCP server gives your coding agent the current Sproutsite documentation and Showcase: guides, components with their options, and code examples. With it, the agent looks up how a building block works instead of guessing. The server is public and read-only. It does not receive your website files; the agent sends only search terms and page IDs.

Websites created with `npm create sproutsite` are already connected. They contain `.mcp.json` for Claude Code and `.codex/config.toml` for Codex. Your agent may ask you to approve the server the first time you open the project.

### Add it to an existing project

For a website you set up manually, add the server address `https://mcp.sproutsite.dev/mcp` to your project. For Claude Code, create `.mcp.json` in the project folder:

```json
{
    "mcpServers": {
        "sproutsite": {
            "type": "http",
            "url": "https://mcp.sproutsite.dev/mcp"
        }
    }
}
```

For Codex, create `.codex/config.toml`:

```toml
[mcp_servers.sproutsite]
url = "https://mcp.sproutsite.dev/mcp"
```

Commit both files so everyone working on the website uses the same setup. Other agents that support remote MCP servers over HTTP use the same address. Check your agent's documentation for where to enter it.

### What the agent can look up

| Tool                   | Use                                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `search_documentation` | Finds guides and Showcase pages for a topic, in English or German.                              |
| `get_document`         | Returns a page, a short overview of its sections, or one section with its examples.             |
| `get_component`        | Returns a component's import, its options and usage examples, for example for `Card` or `Tabs`. |

To check the connection, ask your agent: “Use the Sproutsite MCP server to explain the options of the Card component.” The answer should name the source page on sproutsite.dev.

Each answer states the Sproutsite version the documentation describes. If your website uses an older version, check `sproutsite` in your `package.json` and update it, or ask the agent to follow the behavior of the installed version. See [Updates and backups](/documentation/getting-started/your-website/updates-and-backups/).
