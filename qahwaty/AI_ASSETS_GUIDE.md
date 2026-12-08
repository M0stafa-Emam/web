# Qahwaty AI media replacement guide

## Current visual direction
- Hero headline: “Coffee worth waking up for”
- Brand palette: espresso brown, cinnamon, warm cream, and muted brass (the previous green accent has been replaced).
- A coffee-cup floating button opens the accessible “Your coffee corner” side drawer.

Homepage is styled and ready for generated media. Keep the filenames below so no HTML/CSS edits are needed:

## Images (replace the current SVG concept placeholders with generated images)
- `hero-coffee.svg` — hero artwork, 16:9 or wide composition, subject weighted to the left/center; leave clean negative space. If your generator exports JPG/PNG, update the `src` in `index.html`.
- `category-beans.svg` — category card: coffee beans, landscape 3:2.
- `category-ground.svg` — category card: ground coffee package, landscape 3:2.
- `category-tools.svg` — category card: brewing tools, landscape 3:2.
- `moment-morning.svg` — lifestyle image, wide 3:2.
- `moment-coffee.svg` — lifestyle image, landscape 3:2.
- `moment-friends.svg` — lifestyle image, landscape 3:2.
- `coffee-video-poster.svg` — poster/fallback for the background video.

## Video
- `coffee-brew.mp4` — 8–15 seconds, horizontal 16:9, muted, seamless/loopable, ideally 1080p and compressed for web. The `<video>` element already has autoplay, muted, loop, and playsinline enabled.

## Product photography
Product cards use the existing product data/API image field. Generate real product photos or use photos of actual inventory and update the image URL in the product data/API. Keep the actual product appearance accurate; AI is best used for backgrounds and campaign imagery.

## Notes
- AI image/video generation is not included in this archive; the SVGs are lightweight visual placeholders so the layout works immediately.
- Use no text or logos inside generated images. Qahwaty typography and labels are rendered in HTML for crisp, accessible text.
