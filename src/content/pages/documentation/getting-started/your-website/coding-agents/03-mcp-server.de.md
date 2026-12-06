---
tone:
    odd: default
    even: muted
---

## Den Sproutsite-MCP-Server verbinden

Der Sproutsite-MCP-Server stellt deinem Coding-Agenten die aktuelle Sproutsite-Dokumentation und den Showcase bereit: Anleitungen, Komponenten mit ihren Optionen und Codebeispiele. So schlägt der Agent nach, wie ein Baustein funktioniert, statt zu raten. Der Server ist öffentlich und nur lesend. Er bekommt keine Dateien deiner Website; der Agent sendet nur Suchbegriffe und Seiten-IDs.

Websites, die mit `npm create sproutsite` erstellt wurden, sind bereits verbunden. Sie enthalten `.mcp.json` für Claude Code und `.codex/config.toml` für Codex. Beim ersten Öffnen des Projekts fragt dein Agent eventuell, ob er den Server nutzen darf.

### In einem bestehenden Projekt ergänzen

Bei einer manuell eingerichteten Website trägst du die Serveradresse `https://mcp.sproutsite.dev/mcp` selbst ein. Für Claude Code legst du `.mcp.json` im Projektordner an:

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

Für Codex legst du `.codex/config.toml` an:

```toml
[mcp_servers.sproutsite]
url = "https://mcp.sproutsite.dev/mcp"
```

Committe beide Dateien, damit alle, die an der Website arbeiten, dieselbe Einrichtung nutzen. Andere Agenten, die entfernte MCP-Server über HTTP unterstützen, nutzen dieselbe Adresse. Wo du sie einträgst, steht in der Dokumentation deines Agenten.

### Was der Agent nachschlagen kann

| Werkzeug               | Zweck                                                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `search_documentation` | Findet Anleitungen und Showcase-Seiten zu einem Thema, auf Deutsch oder Englisch.                     |
| `get_document`         | Liefert eine Seite, eine kurze Übersicht ihrer Abschnitte oder einen Abschnitt mit seinen Beispielen. |
| `get_component`        | Liefert Import, Optionen und Anwendungsbeispiele einer Komponente, etwa für `Card` oder `Tabs`.       |

Um die Verbindung zu prüfen, frag deinen Agenten: „Erkläre mir mit dem Sproutsite-MCP-Server die Optionen der Card-Komponente.“ Die Antwort sollte die Quellseite auf sproutsite.dev nennen.

Jede Antwort nennt die Sproutsite-Version, die die Dokumentation beschreibt. Nutzt deine Website eine ältere Version, prüfe `sproutsite` in deiner `package.json` und aktualisiere es, oder bitte den Agenten, sich an das Verhalten der installierten Version zu halten. Siehe [Updates und Sicherung](/dokumentation/einstieg/deine-website/updates-und-sicherung/).
