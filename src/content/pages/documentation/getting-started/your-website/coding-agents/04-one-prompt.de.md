---
tone:
    odd: default
    even: muted
---

## Eine Website mit einem Prompt erstellen

Die [Startseite](/de/) bietet Prompts, mit denen dein Agent eine vollständige Website einrichtet. Starte den Agenten in dem Ordner, in dem die neue Website liegen soll. Diese Tipps helfen, dass die Einrichtung reibungslos läuft.

### Vor dem Start

Verbinde den Sproutsite-MCP-Server für alle deine Projekte. Die neue Website bringt zwar eigene MCP-Einstellungen mit, der Agent liest sie aber erst, wenn er im Ordner der Website gestartet wird.

Für Claude Code:

```sh
claude mcp add --transport http --scope user sproutsite https://mcp.sproutsite.dev/mcp
```

Für Codex:

```sh
codex mcp add sproutsite --url https://mcp.sproutsite.dev/mcp
```

Nur für eine einzelne Codex-Sitzung verbindest du den Server, indem du Codex so startest:

```sh
codex -c 'mcp_servers.sproutsite.url="https://mcp.sproutsite.dev/mcp"'
```

Codex führt Befehle in einer Sandbox aus, die den Netzwerkzugriff sperren kann. `npm create sproutsite@latest` braucht ihn, um Pakete herunterzuladen. Bricht die Einrichtung deshalb ab, erlaube den Netzwerkzugriff wie in der [Codex-Dokumentation zur Sandbox](https://learn.chatgpt.com/docs/sandboxing) beschrieben.

### Nach der Einrichtung

Für die weitere Arbeit startest du den Agenten neu im Ordner der neuen Website. Claude Code fragt einmal, ob es den MCP-Server aus `.mcp.json` nutzen darf. Codex liest `.codex/config.toml` nur in Projekten, die du als vertrauenswürdig markiert hast.

### Prüfen, woher Sproutsite kommt

Deine Website sollte Sproutsite von npm installieren, damit `npm update` geprüfte neue Versionen bringt. Öffne `package.json`: Unter `dependencies` sollte bei `sproutsite` ein Versionsbereich wie `"~0.7.4"` stehen. Beginnt der Wert mit `github:`, `git+` oder `file:`, hat der Agent eine andere Quelle genutzt. Bitte ihn dann, den Eintrag durch die veröffentlichte Version von npm zu ersetzen und `npm install` auszuführen.
