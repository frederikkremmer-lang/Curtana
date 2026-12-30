# Mardøl, Shopify-tema

Et færdigt Online Store 2.0-tema. Der er ikke noget, der skal bygges først.

## Forbind temaet

1. Shopify: **Onlinebutik > Temaer > Tilføj tema > Opret forbindelse fra GitHub**.
2. Vælg `frederikkremmer-lang/Mardoel` og grenen **`shopify-tema`**. Grenen `main` indeholder den gamle HTML-side og kan ikke bruges.

## Gør butikken klar

- **Produkttype** (Ringe, Halskæder, Øreringe, Armbånd) laver kategoriknapperne på forsiden.
- **Kollektioner** med de samme fire navne kobles selv til billederne på forsiden.
- **Ringe:** opret en variant, der hedder `Størrelse`. Så vises størrelsesguiden også.
- **Materiale:** opret et metafelt på produkter med navneområde og nøgle `custom.materiale` (tekst på én linje).
- **Producent og sikkerhed:** udfyld metafelterne Producent, Ansvarlig i EU og Advarsler på hvert produkt (`custom.producent`, `custom.eu_ansvarlig`, `custom.advarsler`, tekst på flere linjer). De vises nederst på produktsiden.
- **Fortryd aftale:** siden med adressen `fortryd-aftale` skal bruge skabelonen `fortryd`. Så kommer linket selv i sidefoden. Formularen sender dig en mail, men **ikke** en automatisk kvittering til kunden. Den skal sættes op, før butikken åbner.
- **Fri fragt, levering og retur:** Temaindstillinger > Fragt, retur og kontakt. Fragtpriserne i Shopify skal passe til teksterne.
- **Menulinks til forsiden:** `/#saadan-handler-du` og `/#hjaelp`.
- **Egen mærkat:** udfyld metafeltet Mærkat (`custom.maerkat`), fx "Kan justeres". Skriv kun det, der er dokumenteret.
- **Farver:** opret en variant, der hedder `Farve` med værdier som Guld og Sølv. Så vises små farveprikker.
- **Udsolgte varer** viser "Skriv dig op". Den sender en mail til butikken. Du skal selv skrive til kunden, når varen er tilbage.
- **Genveje øverst på kategorierne** kommer frem, når mindst to kategorier har varer.
- **Linjerne under købsknappen** rettes i temaeditoren på produktsiden under "Levering, fragt og retur".
- Tagget `Nyhed` på et produkt giver et mærkat på billedet.

## Andres arbejde

Lenis (MIT, darkroom.engineering), skrifttypen Onest (SIL Open Font License) og fotos fra Unsplash.

## Fotos

Alle fotos er stemningsbilleder, ikke Mardøls egne varer. De er hentet på Unsplash under den gratis licens
(https://unsplash.com/license, tjekket 28. december 2026). Ingen af dem viser et genkendeligt ansigt.

| Fil | Fotograf | Kilde |
| --- | --- | --- |
| mardoel-model, mardoel-model-mobil | Saeed Anahid (model: Paniz Rahnama) | https://unsplash.com/photos/-GhLgB-oXNw |
| mardoel-kategori-armbaand, mardoel-trin-2 | PRAHANT STUDIO | https://unsplash.com/photos/bxC7ywxrhcc |
| mardoel-kategori-halskaeder, mardoel-trin-4, mardoel-halskaede | Cat Han | https://unsplash.com/photos/Ks6wd1Zyf1o |
| mardoel-kategori-ringe, mardoel-trin-1 | Tessa Edmiston | https://unsplash.com/photos/ECr_8nuXpBA |
| mardoel-kategori-oereringe | Nataliya Melnychuk | https://unsplash.com/photos/5ngCICAXiH0 |
| mardoel-haender, mardoel-haender-mobil | PRAHANT STUDIO | https://unsplash.com/photos/tuxIYPnfHl4 |
| mardoel-trin-3 | Jackie Tsang | https://unsplash.com/photos/3_YP8_mh-Kg |

## Prøvebutik (kun denne gren)

Viser hele butikken med otte pladsholdere (Ring 1, Halskæde 1 osv.), så man kan se varesider, kategorier og kurv.
Varerne ligger i Shopify som "Ikke listet" og hedder `proeve-...` i adressen. De forsvinder fra siderne,
så snart der er rigtige varer. Slet dem i Shopify, før butikken åbner. Læg ikke denne gren i den aktive butik.
