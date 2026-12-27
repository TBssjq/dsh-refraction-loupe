# Notice and attribution

## Refraction Loupe

This bundle is an original DeepSeek Harness Web plugin by Refraction Loupe
contributors, released under the MIT License (see `LICENSE`).

## Glass-Morphism (upstream inspiration)

The local-lens refraction mathematics and the SVG filter pipeline follow ideas
from **Sasivisvan/Glass-Morphism**:

- Repository: https://github.com/Sasivisvan/Glass-Morphism
- Pinned commit: `a07c37778bf92de1adb1bbef06086bc5ecead3b9` (release v1.0.2)
- License: MIT, `Copyright (c) 2026 Sasivisvan and contributors`
- Upstream `LICENSE` SHA-256: `EE6A9D0618F9DCFC7841A468D34D959A57C06DD717B8FA806B7F2148C378316E`
- Upstream `dist/liquid-glass.js` SHA-256: `ECAE1F393F06FA0F3FBFC3BFC2780B32580A732E6F391702C5F34F0599ADEFA3`

Adapted as ideas: signed-distance-field lens geometry, the Snell displacement
formula, RGBA displacement-map encoding through an SVG `feImage` +
`feDisplacementMap` filter in `backdrop-filter`, and the displacement → optional
blur → saturation → specular filter order.

Original to this plugin: the draggable circular loupe, round lens profile
`sqrt(1 - (1 - t)^2)`, positive magnification coefficient and field clamping,
field generation/encoding, filter-plan construction, and the entire DSH plugin
package (manifest, patch, locale metadata, slots, UI, styles, store, icons).
No upstream bundle code was copied. This plugin is not endorsed by or
affiliated with the Glass-Morphism authors.

Upstream MIT license text:

```text
MIT License

Copyright (c) 2026 Sasivisvan and contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## DeepSeek Harness

DeepSeek Harness (DSH) is a separate project. This package only uses public
client slot, locale and theme extension points; it does not modify DSH source
code.
