# AMEGA SOCIAL – Website

Quellcode der Website [amega.social](https://amega.social/) auf Deutsch und Englisch.

Die Website besteht aus statischem HTML, CSS und JavaScript, ohne Framework, Abhängigkeiten oder Build-Schritt. Sie setzt keine Cookies, nutzt kein Tracking und lädt nichts von fremden Servern.

## Lokal ansehen

```bash
python3 -m http.server 8000 --directory public
```

Danach <http://localhost:8000/> öffnen. Alternativ lässt sich `public/index.html` direkt im Browser öffnen; `site.js` passt die Links dafür an.

## Aufbau

```
public/            Wurzelverzeichnis der Website
├── index.html     Startseite
├── kontakt/       Kontakt
├── impressum/     Impressum
├── datenschutz/   Datenschutzerklärung
├── en/            Englische Version
├── assets/        CSS, JavaScript, Schriften und Bilder
├── robots.txt
└── sitemap.xml
docs/analyse/      Design-, Marken- und UX-Audit
```

| Deutsch | Englisch |
|---|---|
| `/` | `/en/` |
| `/kontakt/` | `/en/contact/` |
| `/impressum/` | `/en/impressum/` |
| `/datenschutz/` | `/en/privacy/` |

## Änderungen

- **Beide Sprachen pflegen:** Jede Seite gibt es als eigene HTML-Datei pro Sprache. Kurze Texte wie Sprechblasen und Formularmeldungen stehen zweisprachig in `public/assets/site.js`.
- **Kopf- und Fußbereich:** Sie sind in jeder HTML-Datei enthalten und müssen überall einzeln geändert werden.
- **Neue Seiten:** In `sitemap.xml` eintragen und `canonical` sowie `hreflang` setzen.
- **Interne Links:** Relativ angeben, damit die Seite auch ohne Webserver funktioniert.
- **Bewegung:** Neue Animationen müssen `prefers-reduced-motion` und den Schalter „Ruhe im Hof!“ beachten.

## Kontaktformular

Das Formular sendet nichts an einen Server. Es öffnet einen Entwurf an `info@amega.social` im E-Mail-Programm der Besucher und bietet danach an, die Nachricht zu kopieren.

## Veröffentlichen

Den Inhalt von `public/` in das Wurzelverzeichnis des Webservers legen. Er muss für Verzeichnisse die jeweilige `index.html` ausliefern.

## Lizenzen

Die Schriften Caprasimo und Figtree stehen unter der SIL Open Font License 1.1, siehe [`fonts-license.txt`](public/assets/fonts-license.txt).
