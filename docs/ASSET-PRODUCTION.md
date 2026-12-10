# TimeBox 正式素材生产计划
## Scope
The existing scene planner defines 106 theme slots, not 106 mandatory files. 45 character-kind slots and 61 scene slots. Scene slots may also accept video and music. Unconfigured scenes fall back to default companionship art; no need to populate every seasonal slot before release. Inventory is generated from the actual application catalog by `npm run assets:inventory` (stdout JSON; no cloud calls, no storage mutation). The source of truth remains lib/scene-keys.js, lib/character-rig.js, lib/wardrobe.js, lib/pet-room.js and lib/birthday-stages.js.

| Group | Slots | Priority |
|---|---:|---|
| 小猫完整立绘与部件 | 10 | A |
| 小妍公仔完整立绘与部件 | 9 | A |
| 小猫换装 | 9 | B |
| 小妍公仔换装 | 9 | B |
| 小屋家具 | 8 | B |
| 默认陪伴与生日共用场景 | 2 | A |
| 生日七幕 | 7 | A |
| 月份 | 12 | C |
| 二十四节气 | 24 | C |
| 节日 | 12 | C |
| 四季 | 4 | C |

## A. Character references and rig production
Approve one full-body reference per character before producing layers. No private appearance reference is stored in Git. Use transparent PNG or WebP, identical 512–1024 px coordinate canvas per character (recommend 1024 square, provisional), preserve placement, no per-part trimming, sufficient joint overlap. Pivots from manifest are provisional; tune with final art. Complete fallback image and all layers are needed for rig activation. Do not generate independent unrelated character designs for individual pieces.
- Cat fallback `pet-cat`: tail, body, paw-left, paw-right, head, ear-left, ear-right, eyes, accessory; keys `pet-cat-rig-<part>`.
- Doll fallback `warmie-doll`: hair-back, body, arm-left, arm-right, head, eyes, hair-front, accessory; keys `warmie-doll-rig-<part>`.
- Review composited neutral pose, blink, walk, sleep, wave, pat and play. Existing duo engine has greet, pet, play, rest, celebrate actions. These are procedural poses; no separate image upload keys for each action are currently required.

## B. Wardrobe and room
Use same-canvas transparent overlays for wardrobe; no independent cropped images. Nine items per character (head/body/accessory, three each), exact theme keys from inventory. Current room has 8x6 grid and eight furniture types: bed 2x2, rug 2x1, bowl 1x1, yarn 1x1, tower 2x2, plant 1x1, sofa 2x1, scratch 1x2. Make furniture on transparent backgrounds in footprint proportions. Theme colors and room grid are rendered by code. Four room themes do not imply four separate artwork upload keys. Verify rotation, legibility and character overlap.

## C. Scenes and birthday
Default scene and seven-stage birthday sequence first; optional common birthday scene. For scene artwork, recommend composition-safe foreground and background, no text burned in, sufficient margins for mobile and desktop cropping. The app accepts images plus optional video/music for each scene key. Default fallback means monthly, solar terms and holidays may be delivered incrementally. Birthday keys: celebration-intro, celebration-gift, celebration-cake, celebration-wish, celebration-candles, celebration-party, celebration-letter. Preserve server-side release gate; never publish private birthday material before intended unlock. Do not hardcode personal date or message in Git. Music and video are separate asset variants, not counted as mandatory files.

## D. Integration
Owner selects the exact theme slot in the scene planner, uploads to private cloud, publishes and sets unlock day. Art files remain outside the public source repository. R2 upload is already manually accepted by the owner; no repeat live R2 QA or new quota. Review private assets in actual desktop/mobile view only after owner supplies them. 
## E. Acceptance
- Full and layered reference pose align; actual alpha, consistent canvas, no seam gaps at pivots.
- Wardrobe overlays match approved body.
- Furniture fits grid and rotation.
- Birthday sequence works without advance unlock or leaked content.
- Desktop/mobile crop, reduced-motion fallback, and idle animation remain compatible.
- Keep inventory test in CI, update if actual catalog changes. Asset artwork is not created or approved by this document.
