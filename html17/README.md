# Basketball Club Introduction Layout — Optimized

A responsive, image-led basketball club introduction section with four key statistics. Built with standalone HTML and CSS; no framework or JavaScript dependency.

## What changed

- Reduced the desktop gap between the main image and the content column.
- Balanced the two-column proportions and allowed the main image to fill the full height of the story block.
- Tightened the spacing between the heading, description, secondary image, and statistics.
- Added a light divider above the statistics to create a clearer section boundary.
- Standardized typography, label styling, image corners, and statistic number sizing.
- Moved the single-column breakpoint to 820px so tablet layouts do not become cramped.
- Improved the two-column statistics layout on tablet and mobile.
- Replaced the mixed statistics values with numeric values: 2014, 1, 28, and $15.5M.
- Added scroll-triggered count-up animation using IntersectionObserver; each value animates once when it enters the viewport.
- Respects the user's reduced-motion accessibility preference and displays final values if JavaScript or IntersectionObserver is unavailable.
- Added descriptive image alt text and image-loading hints.

## Responsive behavior

- Desktop (over 1024px): two-column editorial layout and four statistics in one row.
- Small desktop / landscape tablet (821–1024px): tighter two-column layout.
- Tablet (561–820px): stacked image and content; statistics in two columns.
- Mobile (up to 560px): compact stacked layout; statistics in two columns.

## Files

- `index.html` — page structure and editable content
- `css/style.css` — responsive layout and visual styling
- `js/count-up.js` — scroll-triggered number animation
- `images/basketball-hoop.svg` — original main-image placeholder
- `images/basketball-player.svg` — original secondary-image placeholder

## Content to verify before publishing

- `Chicago location` currently displays `1`, assuming the club has one Chicago location. Update the `data-target` value in `index.html` if the actual count differs.
- The two SVG files are placeholders and should be replaced with real basketball photography before publication.
