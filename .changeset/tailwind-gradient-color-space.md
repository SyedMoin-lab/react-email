---
'react-email': patch
---

Fix `<Tailwind>` writing `in oklab` into `bg-gradient-to-*`, `bg-radial` and `bg-conic` gradients. Browsers and email clients that don't know this syntax showed no gradient.
