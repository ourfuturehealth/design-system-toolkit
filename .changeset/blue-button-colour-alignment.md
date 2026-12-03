---
"@ourfuturehealth/toolkit": minor
"@ourfuturehealth/react-components": minor
---

Add destructive Buttons and optional trailing toolkit icons in both packages, align responsive Button sizing, add semantic colour aliases, and correct the brand background colour.

## Consumer action
Action required

## Migration notes
`$ofh-color-background-brand` now resolves to navy `#011D4B` instead of royal blue `#084571`; check contrast and visual treatment where it is used in both Participant and Research themes. The Button's desktop minimum height increases from 64px to 68px for text-only controls and native inputs, so check surrounding layouts in both themes. Button and anchor controls can now use optional `iconName`, and the `destructive` variant is available. Existing API names remain available, including the legacy `$ofh-color-border-primary-inverted` alias.
