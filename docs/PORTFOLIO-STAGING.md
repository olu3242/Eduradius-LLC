# EduRadius portfolio showcase — staging release criteria

Base: production commit db1d5f045533b1f6d46494bcf97299915e84437c. Additive presentation-only feature. No database changes, production environment changes, or deployment promotion. Keep the Vercel preview protected.

## Brand provenance
- fido.png: olu3242/Fido@ecf902d224ffaa353a4fe3fa4774a4e614b6049f:assets/fido/brand/fido-mark.png (source Git blob f976903b8e935f326f1bf0a76335c836dd9cc702)
- assurapay.png: olu3242/AssuraPay@e0bc3e2d902843e80d7bca3848a9fa411d049a96:apps/web/public/images/assurapay-symbol.png (source Git blob 6e3776fe3449a82bf8c233b3116df00cbd70933e)
- i-way.svg: olu3242/I-WAY@47d06c5201a1b30c78f65d37fcd79e36b6282d88:site/public/assets/brand/i-way-icon.svg (source Git blob d7ffafec5753d7cb5fb7bef5ad27138eb098d639)
- revstax.svg: olu3242/RevStaX@59789ffed8dc89df8e064f4cca873353aea6e9b3:brand/logo-symbol.svg (source Git blob 9a2f2fac03a5bc1ff4b2bb6e004dbdcbffe4da4e)
- planora.svg: olu3242/Planora-AI-@79b9af307f15055c0347e890c0405152afa5e8ff:public/brand/planora-mark.svg (source Git blob 48b8dfe984ae533091aa80c6ad8352382e279be8)
- kajola.svg: olu3242/Kajola@58e916e742bf0528b20c75dc71419165200ef1d5:apps/web/app/icon.svg (source Git blob d123eb7d366f7f8cb08a969e9a7277f80ffda0fc)
- Cybergents, Ziplogistics/RelayGrid and Teensurance: vector marks derived from their existing repository header brand markup and styles.
- Foodify AI, BOSS and MedLink: native brand mark/wordmark treatments from product header sources.
- Contracting OS and Education Platform: EduRadius parent brand.
- Gold Rush: Africa Legends and PortLedger: product-name fallbacks pending approved logo files.

Public descriptions and development stages are conservative editorial summaries, not deployment, compliance, commercial or customer-adoption claims. Review branding, descriptions and public portfolio scope before promotion.

## Required release checks
- Type check; portfolio data and source integration tests; Next build without database credentials.
- Desktop 1440px, tablet 1024px, mobile 390px and 320px: responsive rendering, local assets, navigation, card selection, previous/next, dark/light theme and initiative-aware briefing CTA. Do not submit an inquiry.
- Automatic progression, pause/resume, reduced-motion behavior, accessible labels. Browser harness runs on isolated CI without production credentials.
- Protected preview inspection, production alias/commit unchanged and owner approval before release.
- Existing public workspace API can return its fallback when preview lacks a database. Do not connect to production merely to certify a static portfolio.

Certification status: pending hosted build and browser evidence. A planned check is not a pass.
