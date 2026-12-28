---
tone:
    odd: default
    even: muted
fullWidth: true
---

## Google Maps statt OpenStreetMap nutzen

**Wann nutzen:** Wenn deine Besucher Google Maps besser kennen oder du die Satellitenansicht und die Routenplanung von Google möchtest. Google Maps findet den Ort über die Adresse; Koordinaten sind optional.

**Frag deinen Agenten:** „Zeig unser Büro auf einer Google-Maps-Karte. Der Schlüssel steht schon in der .env.“

Google Maps braucht einen Schlüssel für die Maps Embed API. Die Einbettung ist kostenlos, der Schlüssel setzt aber ein Google-Cloud-Konto mit Rechnungskonto voraus. Du legst ihn einmal an:

1. Erstelle in der [Google Cloud Console](https://console.cloud.google.com/) ein Projekt, aktiviere die **Maps Embed API** und lege einen API-Schlüssel an.
2. Beschränke den Schlüssel: Wähle unter den Anwendungsbeschränkungen **Websites** und trage deine Domain ein, zum Beispiel `https://www.example.com/*`; erlaube unter den API-Beschränkungen nur die **Maps Embed API**. Ergänze `http://localhost:4321/*`, wenn du die Karte in der lokalen Vorschau laden möchtest.
3. Trag den Schlüssel in die private `.env` der Website ein, nie in eine Inhaltsdatei: `GOOGLE_MAPS_EMBED_KEY="…"`.

Der Schlüssel ist nach dem Klick in der Adresse der Karte sichtbar, weil Google ihn dort verlangt. Die Beschränkungen aus Schritt 2 verhindern, dass andere Websites ihn nutzen. Ohne Schlüssel zeigt die lokale Vorschau auf dem Platzhalter einen Hinweis statt der Schaltfläche zum Laden, und der Build bricht mit einer Fehlermeldung ab. Dieser Showcase hat keinen Schlüssel, deshalb zeigt dieses Beispiel nur den Code.

```mdx
import { MapEmbed } from 'sproutsite/components';

<MapEmbed
    provider="google"
    title="Ferncastle IT in Dresden"
    address="Altmarkt, 01067 Dresden"
    privacyPolicy="/datenschutz/"
/>
```
