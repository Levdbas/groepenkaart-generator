# Changelog

## [2.5.2](https://github.com/Levdbas/groepenkaart-generator/compare/2.5.1...2.5.2) (2026-12-21)


### 🐛 Bug Fixes

* distinguish RCBOs from RCD assignments ([cc8e3ad](https://github.com/Levdbas/groepenkaart-generator/commit/cc8e3ad26937957fd630b1fcedf5abca6b961bb3))

## [2.5.1](https://github.com/Levdbas/groepenkaart-generator/compare/2.5.0...2.5.1) (2026-12-21)


### 🐛 Bug Fixes

* update width for "other" modules to be a max of 5 instead of 4. ([9474400](https://github.com/Levdbas/groepenkaart-generator/commit/9474400fe957ba26711dda10af2dd9a776d7caec))

## [2.5.0](https://github.com/Levdbas/groepenkaart-generator/compare/2.4.0...2.5.0) (2026-11-30)


### ⛰️ Features

* update RCD-2P type to include widthRange and adjust related schema and documentation ([8a6e8ce](https://github.com/Levdbas/groepenkaart-generator/commit/8a6e8ce89a1801e8742213aa3eb3eb11b966ca2f))

## [2.4.0](https://github.com/Levdbas/groepenkaart-generator/compare/2.3.0...2.4.0) (2026-11-29)


### ⛰️ Features

* implement drag-and-drop functionality for module placement and update related layout logic ([1cc0ca6](https://github.com/Levdbas/groepenkaart-generator/commit/1cc0ca6440c866218af078b3fefda86a584a3302))
* update MCB-2P type to include widthRange and adjust related schema and tests ([5a78c64](https://github.com/Levdbas/groepenkaart-generator/commit/5a78c64a397a3f8b974b6e2d1fa791ad6bfb155c))

## [2.3.0](https://github.com/Levdbas/groepenkaart-generator/compare/2.2.0...2.3.0) (2026-11-13)


### ⛰️ Features

* Add a full-card QR code to each kast in PDF exports ([#66](https://github.com/Levdbas/groepenkaart-generator/issues/66)) ([83c0ff1](https://github.com/Levdbas/groepenkaart-generator/commit/83c0ff1998a67745eaafd6bfd2f9f37e9ba9e796))
* add schema v8 with optional colors for main switches ([#67](https://github.com/Levdbas/groepenkaart-generator/issues/67)) ([c356b8b](https://github.com/Levdbas/groepenkaart-generator/commit/c356b8b63581cb05beb54a3786c8c371ff6dcf83))
* add visual representation of boxes in PDF and print output ([#63](https://github.com/Levdbas/groepenkaart-generator/issues/63)) ([aab2f50](https://github.com/Levdbas/groepenkaart-generator/commit/aab2f5051c5e0d48fd5a4e4566d05a5e479a2372))
* support variable widths for MCB-3P and MAINS-4P modules ([#67](https://github.com/Levdbas/groepenkaart-generator/issues/67)) ([c356b8b](https://github.com/Levdbas/groepenkaart-generator/commit/c356b8b63581cb05beb54a3786c8c371ff6dcf83))

## [2.2.0](https://github.com/Levdbas/groepenkaart-generator/compare/2.1.1...2.2.0) (2026-11-02)


### ⛰️ Features

* show a compact legend on printed group cards ([#60](https://github.com/Levdbas/groepenkaart-generator/issues/60)) ([f8c78d3](https://github.com/Levdbas/groepenkaart-generator/commit/f8c78d3d69dc9c2bf0f16488494eabde4c16fd49))

## [2.1.1](https://github.com/Levdbas/groepenkaart-generator/compare/2.1.0...2.1.1) (2026-10-31)


### 🐛 Bug Fixes

* (smoke) alarm badges are now also red ([c4da1f3](https://github.com/Levdbas/groepenkaart-generator/commit/c4da1f33d8c4dc004dffe65d5a7deb45dff45415))
* improve tooltip formatting and update placeholder text in index.html ([6e7095c](https://github.com/Levdbas/groepenkaart-generator/commit/6e7095cca9cdb97046869bf66c9ba071a9a50ae2))
* migrate v5 bell transformers by removing direct RCD links and update related tests ([96d2a95](https://github.com/Levdbas/groepenkaart-generator/commit/96d2a95b9be46d0d47c68e3cb4fe510534147e8f)), closes [#56](https://github.com/Levdbas/groepenkaart-generator/issues/56)
* reorder netbeheerder options into a more logical order (reported by @True) ([339d0f1](https://github.com/Levdbas/groepenkaart-generator/commit/339d0f1c2a24fac3594468b20758746dada3e3ac))

## [2.1.0](https://github.com/Levdbas/groepenkaart-generator/compare/2.0.0...2.1.0) (2026-10-29)


### ⛰️ Features

* add option to duplicate a module ([8fde2b1](https://github.com/Levdbas/groepenkaart-generator/commit/8fde2b13395cc19a2c6595d0794abe19ddc7610e)), closes [#49](https://github.com/Levdbas/groepenkaart-generator/issues/49)
* add options to trim empty rows in PDF output for a more compact layout ([#53](https://github.com/Levdbas/groepenkaart-generator/issues/53)) ([2c31a74](https://github.com/Levdbas/groepenkaart-generator/commit/2c31a74642e39d2a337e3133e66a94c65f0c7a46))
* choose the netbeheerder from a list ([943289a](https://github.com/Levdbas/groepenkaart-generator/commit/943289a58f5dafc54885ff9d1a06b95dcdd0ad14)), closes [#46](https://github.com/Levdbas/groepenkaart-generator/issues/46)
* enable PDF compression to reduce file size of rasterized warning icons ([7119e11](https://github.com/Levdbas/groepenkaart-generator/commit/7119e115fe71f6362fde799143d5e51be2d26d00))
* Leg voedingsvolgorde van kWh-meters vast ([#54](https://github.com/Levdbas/groepenkaart-generator/issues/54)) ([9680040](https://github.com/Levdbas/groepenkaart-generator/commit/96800407e1a03ce498f4865a4ada2e9d368e9a6f))
* size modules to the DIN module ratio ([272003b](https://github.com/Levdbas/groepenkaart-generator/commit/272003b9c98e19da355fbc590620bc7673d3f951)), closes [#45](https://github.com/Levdbas/groepenkaart-generator/issues/45)


### 🐛 Bug Fixes

* adjust height calculation for general info section in PDF ([1bd54d7](https://github.com/Levdbas/groepenkaart-generator/commit/1bd54d74c8a57ba745cd0c3ca18a3d34306fc0a6))
* mark Bell-TRANSFORMER as mcbLinkable and update related tests ([2d79d87](https://github.com/Levdbas/groepenkaart-generator/commit/2d79d87203605d9198073d8f5774101b6df6b92d))


### ⚙️ Miscellaneous Tasks

* allow OTHER module types to be linked to aardlekschakelaars as well ([09ec494](https://github.com/Levdbas/groepenkaart-generator/commit/09ec4943ae0f5ed99b5e448a2197a9f6e5b22f93))
* remove release-as version from release-please configuration ([cb57d40](https://github.com/Levdbas/groepenkaart-generator/commit/cb57d40e21beb1906ab3a8a8b4fc6b5483e544aa))
* update bug report template to remove outdated instructions for file submission ([4c4c2f8](https://github.com/Levdbas/groepenkaart-generator/commit/4c4c2f858ba6e680dc96ba633832d886e00ba48a))
* update GitHub Actions to use latest versions of checkout, setup-node, configure-pages, upload-pages-artifact, and deploy-pages ([06391e9](https://github.com/Levdbas/groepenkaart-generator/commit/06391e9fdf123beaf11c7688ccd200eb2f98ee8d))

## [2.0.0](https://github.com/Levdbas/groepenkaart-generator/compare/1.0.0...2.0.0) (2026-10-18)


### ⛰️ Features

* compacte c2-deellinks en QR-code voor schema v5, c1- en #data=-links blijven leesbaar ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* dinrail stopcontact en andere modules koppelen aan een installatieautomaat met overname van fasen en nominale stroom ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* expertmodus voor technische velden zoals gevoeligheid, aardlektype en nominale stroom ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* groepenkaart model 5 and beta features ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* hulppagina om een groepenkaart te anonimiseren voor bugmeldingen ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* meerdere bijzondere installaties (zonnepanelen, EV-lader, thuisbatterij) per module en effectieve waarschuwingen voor modules die een onderverdeler voeden ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* moduletypecatalogus met variabele breedte (RCBO-2P, OTHER) en nieuw type SPD-4P ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* PDF-voorbeeld per pagina met in- en uitzoomen en downloadknop ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* RCD- en RCBO-modules direct in de kast plaatsen, met 2- of 4-polige fasen ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* schema v5 met kasten en modules met stabiele IDs, plus migraties van schema v1 t/m v4 ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* visuele kast met rails en plekken, modules plaatsen, selecteren en verplaatsen (complete rebuild of UX) ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* voeding per kast: hoofdaansluiting, onderverdeler en gekoppelde kast, met aansluitwaarde 1x10A ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))


### 🐛 Bug Fixes

* omschrijving van expertmodus en afhandeling van aardlektypes ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))


### 🚜 Refactor

* afhandeling en opmaak van waarschuwingen in de PDF ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))


### 📚 Documentation

* README, schema en moduletypes bijgewerkt voor schema v5 ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))


### ⚙️ Miscellaneous Tasks

* beta-deployment workflow toegevoegd ([eeb2eba](https://github.com/Levdbas/groepenkaart-generator/commit/eeb2eba41c0ed0a920b259a9ea1a5e6ec17d0bb4))
* update release configuration with bootstrap SHA and release version ([17b6428](https://github.com/Levdbas/groepenkaart-generator/commit/17b642844da539283d2401fd17f304a67dc0e3de))
