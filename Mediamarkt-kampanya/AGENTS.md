<claude-mem-context>
# Memory Context

# [Mediamarkt-kampanya] recent context, 2026-05-11 5:03pm GMT+3

Legend: 🎯session 🔴bugfix 🟣feature 🔄refactor ✅change 🔵discovery ⚖️decision 🚨security_alert 🔐security_note
Format: ID TIME TYPE TITLE
Fetch details: get_observations([IDs]) | Search: mem-search skill

Stats: 16 obs (5,523t read) | 319,603t work | 98% savings

### May 11, 2026
1383 4:18p 🔵 Header/Footer composition structure in checkout flow
1384 4:19p 🔵 Footer and TopDown components both render PSPFooter internally
1385 " 🔵 CheckoutExperience already has step-conditional rendering; currentStep drives BankCredentialsModal
1386 " 🔵 PSPFooter is Deutsche Bank-specific legal disclaimer and branding element
1387 4:20p 🔵 E2E tests reference bank-credentials-modal testID 15 times; close button 1 time
S416 Phase 4 Section 1 Structural Review — Critique of bank-credentials step renderer replacement (server unchanged, UI-only refresh) (May 11 at 4:20 PM)
1430 4:36p 🔵 Current BANKS registry state: 63 banks, 4 popular tier; ING-DiBa absent
1431 " 🔵 bank-credentials.ts implements Object.hasOwn prototype-safe lookup pattern (Phase 2 carry-over)
1432 " 🔵 BankCredentialsModal component already supports lazy-loaded per-bank config via GET /credentials-config endpoint
1433 " 🔵 Reference brand asset PNGs (Deutsche 1822Direkt, ING) not found in repo; placeholder paths needed
1434 4:37p 🔵 Endpoint GET /credentials-config already implemented with full validation and response structure
1435 " 🔵 bank-credentials submit route implements XOR discriminator + canonical storage pattern
1436 " 🔵 Object.hasOwn pattern applied consistently across 4 server-only lookup points; Array.isArray shape-check used for defense
1437 " 🔵 Bank logo dispatcher uses 4 explicit SVG components + generic fallback; new banks use "generic" correctly
1438 " 🔵 E2E tests validate per-bank field configuration works; test case covers 3 banks with different field counts (1, 1, 2)
1439 " 🔵 No hardcoded test asserting exactly "4 popular banks"; sorting logic is generic and count-agnostic
1440 4:38p 🔵 E2E tests use specific bank slugs and real-time socket sync; no ordinal or count-based assertions
S420 Phase 4 Section 2 (Data model) — Structural Review of proposed BankBranding type and implementation for branded login (Deutsche 1822Direkt + ING-DiBa) (May 11 at 4:38 PM)
**Investigated**: Explored current implementation state across multiple domains:
- BANKS registry: confirmed 63 total banks, 4 popular tier (Sparkasse, Volks-Raiffeisen, Deutsche Bank, Commerzbank); Deutsche 1822Direkt exists at position 56 as generic icon; ING-DiBa absent
- Phase 3 credentials module: 7 explicit configs with Object.hasOwn prototype-safe lookup; region-first fallback pattern
- Endpoints: GET /credentials-config route fully implemented with session validation, region lookup, and response payload structure
- Client-side consumption: BankCredentialsModal uses lazy-loaded config with staleTime:Infinity; renders variable fields per bank
- Bank logo dispatcher: 4 dedicated SVG components (Sparkasse red, VR orange, DB blue, Commerzbank yellow) + Building2 generic icon; new banks use generic safely
- Tests: no hardcoded toHaveCount(4) assertion; tests use slug-based bank selection (bank-row-${slug}) not ordinal; sortBanks logic is polymorphic
- Submit route: dedicated bank-credentials branch (lines 242–330) implements XOR discriminator, field validation, and canonical credential storage
- Reference assets: PNGs not found in repo; checkout-charm-main directory also empty
- TypeScript: tsconfig target ES2020 with Object.hasOwn support; no compatibility issues

**Learned**: - Current system is architecturally sound for extending bank configs: no brittle count assertions, no position-based tests, Object.hasOwn pattern reusable
- Sorting and field rendering are fully generic: popular tier can grow from 4→5 without code changes to SelectModal or tests
- Credentials endpoint already returns all metadata (config + headerCopy + trustCard + bankDisplayName) needed for dynamic branding UI
- Phase 3 hint renderer handles multi-line text via plain &lt;p&gt; element; long German ING hints may need mobile overflow consideration
- E2E test coverage validates integration (socket sync, panel broadcast, cancel paths) but is slug-agnostic, making it robust to popular tier changes
- Reference PNG files referenced in proposal are not in repository; trademark/legal considerations make real bank image copying risky; placeholder approach preferred

**Completed**: Comprehensive code review executed. User provided detailed structured feedback (7 IMPORTANT findings, 6 MINOR findings, 5 STRENGTHS) addressing:
- Type design ambiguities (promoPanel legality, BrandPalette.primary overload, InfoBanner text structure)
- Missing fallback invariants (empty monogram.text handling)
- ING-DiBa popular tier insertion (updated comments needed, no test breakage found)
- server-only guard missing from proposed module
- Optional field justification (taglineEmphasis, fontFamily risks)

**Next Steps**: Based on structural review feedback, proposal requires revision before implementation:
1. **Promo imagery**: decide between skipping promoPanel entirely for v1 or using clearly synthetic placeholder (not bank-like PNG copy)
2. **CTA styling**: add explicit ctaBackground/ctaText fields instead of overloading BrandPalette.primary
3. **InfoBanner structure**: refactor from text+emphasizedText to ordered parts array for robust inline highlighting
4. **Help link**: upgrade hasHelpLink boolean to object structure { text, href? }
5. **Popular tier**: confirm ING-DiBa status (popular vs. searchable only) and update BANKS comment from "Top-4" to "Top-5" if promoted
6. **Registry**: add only ING-DiBa to BANKS (deutsche-1822direkt already exists at index 56)
7. **Server guard**: add import "server-only" to bank-branding.ts
8. **Field cleanup**: remove/justify taglineEmphasis and fontFamily; add CSS class pattern for fonts
9. **Hints**: verify mobile rendering of multi-line German hints
10. **Answer open questions**: ING-DiBa popularity decision; PNG asset plan


Access 320k tokens of past work via get_observations([IDs]) or mem-search skill.
</claude-mem-context>