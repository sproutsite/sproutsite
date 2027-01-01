---
tone: muted
---

## Von der Unterseite zurück zur Übersicht

Mit `breadcrumbs.enabled` erscheinen über dem Seitentitel Links zu den übergeordneten Seiten. Welche das sind, bestimmt die Seitenstruktur. Ein Menüpunkt allein erzeugt keine Seite. Damit „Fotografie“ im Pfad erscheint, braucht der Ordner `workshops/fotografie/` eine eigene `page.yaml`.

Heißt diese Seite „Alle Fotoworkshops für Einsteiger und Fortgeschrittene“, kannst du dort `breadcrumb: Fotografie` setzen. Der vollständige Titel bleibt auf der Seite stehen. Sproutsite gibt den sichtbaren [Navigationspfad](/showcase/breadcrumbs/) auch als strukturierte Daten vom Typ `BreadcrumbList` für Suchmaschinen aus.
