# Amer Karim · Integration by Parts

`∫ u dv = u v − ∫ v du` worked through four standard products, with the two terms shown separately and the answer checked against a numerical integral. In Arabic.

**Live:** https://amerkarim09.github.io/Amer-Karim-Integration-by-Parts/

## What it does

1. **The choice.** For each product the page shows the four pieces of the formula: `u`, `dv`, `du` and `v`.
2. **The two terms.** The boundary term `[u v]` between the limits, the second integral `∫ v du`, and the value they produce. The check is Simpson's rule with two thousand strips, so the exact answer and the numerical one sit side by side with their gap.
3. **All four products at once.** `x·eˣ`, `x·cos x`, `x·sin x` and `x·ln x` on the same limits, each with its value and whether the check agreed.

`x·ln x` carries a domain of its own: the lower limit must be above zero, and anything at or below it is refused rather than evaluated.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
ByParts.definite('xexp', 0, 2)   // exact e² + 1 = 8.389056, numerical 8.389056
ByParts.terms('xexp', 0, 2)      // boundary 14.778, second integral 6.389, value 8.389
ByParts.simpson((x) => x * x, 0, 3)   // 9
```

Every refusal throws with an Arabic message the page shows as it is: an upper limit below the lower one, a logarithm product starting at or below zero, an unknown pair, and non-numeric limits.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: Simpson on `x²`, the exact and numerical answers agreeing for all four products, `x·eˣ` giving `e² + 1`, `x·cos x` matching its antiderivative, the two terms adding back to the integral for two products, every pair carrying its four pieces, six refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without its own Simpson rule.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
