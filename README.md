# Curtana, Shopify-tema

Et færdigt Online Store 2.0-tema. Der er ikke noget, der skal bygges først.

## Forbind temaet

1. Shopify: **Onlinebutik > Temaer > Tilføj tema > Opret forbindelse fra GitHub**.
2. Vælg `frederikkremmer-lang/Curtana` og grenen **`shopify-tema`**. Grenen `main` indeholder den gamle HTML-side og kan ikke bruges.

## Gør butikken klar

- **Produkttype** (Ringe, Halskæder, Øreringe, Armbånd) laver kategoriknapperne på forsiden.
- **Kollektioner** med de samme fire navne kobles selv til billederne på forsiden.
- **Ringe:** opret en variant, der hedder `Størrelse`. Så vises størrelsesguiden også.
- **Materiale:** opret et metafelt på produkter med navneområde og nøgle `custom.materiale` (tekst på én linje).
- **Producent og sikkerhed:** udfyld metafelterne Producent, Ansvarlig i EU og Advarsler på hvert produkt (`custom.producent`, `custom.eu_ansvarlig`, `custom.advarsler`, tekst på flere linjer). De vises nederst på produktsiden.
- **Fortryd aftale:** siden med adressen `fortryd-aftale` skal bruge skabelonen `fortryd`. Så kommer linket selv i sidefoden. Formularen sender dig en mail, men **ikke** en automatisk kvittering til kunden. Den skal sættes op, før butikken åbner.
- **Fri fragt, levering og retur:** Temaindstillinger > Fragt, retur og kontakt. Fragtpriserne i Shopify skal passe til teksterne.
- **Menulinks til forsiden:** `/#saadan-handler-du` og `/#hjaelp`.
- Tagget `Nyhed` på et produkt giver et mærkat på billedet.

## Andres arbejde

Lenis (MIT, darkroom.engineering), skrifttypen Onest (SIL Open Font License) og fotos fra Unsplash.
