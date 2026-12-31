# EduRadius portfolio showcase — staging release criteria

Base: production commit db1d5f045533b1f6d46494bcf97299915e84437c. Additive presentation-only feature. No database changes, production environment changes, or deployment promotion. Keep the Vercel preview protected.

## Owner-approved public scope
Five featured initiatives only: Fido, Cybergents, AssuraPay, I-WAY and Foodify AI. The eleven unlisted initiatives and their unused public portfolio assets are excluded from the website source, not simply hidden. The underlying project repositories are unchanged. Production remains on hold for owner review of the five-product overview and completed staging certification.

## Brand provenance
- fido.png: olu3242/Fido@ecf902d224ffaa353a4fe3fa4774a4e614b6049f:assets/fido/brand/fido-mark.png (source Git blob f976903b8e935f326f1bf0a76335c836dd9cc702)
- assurapay.png: olu3242/AssuraPay@e0bc3e2d902843e80d7bca3848a9fa411d049a96:apps/web/public/images/assurapay-symbol.png (source Git blob 6e3776fe3449a82bf8c233b3116df00cbd70933e)
- i-way.svg: olu3242/I-WAY@47d06c5201a1b30c78f65d37fcd79e36b6282d88:site/public/assets/brand/i-way-icon.svg (source Git blob d7ffafec5753d7cb5fb7bef5ad27138eb098d639)
- Cybergents: existing vector mark derived from its repository header brand markup and styles, retained unchanged from the certified 16-product preview.
- Foodify AI: existing native flower mark/wordmark treatment sourced from the product header, retained unchanged.

Public descriptions and development stages are conservative editorial summaries, not deployment, compliance, commercial or customer-adoption claims. Review branding, descriptions and public portfolio scope before promotion.

## Required release checks
- Type check; portfolio data and source integration tests; Next build without database credentials.
- Desktop 1440px, tablet 1024px, mobile 390px and 320px: responsive rendering, local assets, navigation, card selection, previous/next, dark/light theme and initiative-aware briefing CTA. Do not submit an inquiry.
- Automatic progression, pause/resume, reduced-motion behavior, accessible labels, and five distinct cascading card animations. Browser harness runs on isolated CI without production credentials.
- Protected preview inspection, production alias/commit unchanged and owner approval before release.
- Existing public workspace API can return its fallback when preview lacks a database. Do not connect to production merely to certify a static portfolio.

Certification status: pending hosted build and browser evidence. A planned check is not a pass.
