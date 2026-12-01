# Editing homepage content

The homepage's editorial layout, hero, featured story, section headings and navigation are driven by `src/data/homepage.json`. The refreshed article rail and news list use the feeds described below. While `npm run dev` is running, saved edits update the preview automatically. A deployed site needs a fresh `npm run build` and deployment to publish changes; the JSON is bundled at build time, not an online CMS.

## Content sections

| JSON key | Controls |
| --- | --- |
| `hero` | Main heading, overline, logos, background image/video and CTA |
| `transformation` | Theme-row heading and cards, copy, images, colours and per-card links |
| `insights` | Section heading, featured card and author; the article rail uses the perspectives feed |
| `caseStudies` | Slider heading, action label/link and source cards |
| `news` | Heading and action link; the news-release feed supplies the rows, with the original `items` count preserving the visible layout |
| `careers` | Heading, overline, body, buttons and collage images (`depth` 0 far to 1 near sets size, fade, blur and scroll speed) |
| `footer` | Heading, quick-link groups, canvas prompts, copyright and privacy link |
| `navigation` | Floating prompt suggestions and navigation pills |

The shared footer and navigation use these JSON defaults across the website. The reusable theme row and three-column slider also use the JSON as their default content, including their Components-page examples. The Insights-page rails and filtered grid use the feeds above; canvas answer content and the card catalog examples remain in `src/data/content.js`. Editing homepage articles does not change those separate collections.

## Refreshed TCS content feeds

Each source-controlled feed contains ten records with the same schema:

| Feed | Source and use |
| --- | --- |
| `src/data/feeds/news-releases.json` | TCS newsroom releases; homepage news rows |
| `src/data/feeds/perspectives.json` | TCS Perspectives articles; homepage article rail and Insights perspectives rail |
| `src/data/feeds/blogs.json` | Blogs discovered from `https://www.tcs.com/tcs-insights`; Insights blog rail |
| `src/data/feeds/research.json` | Articles and white papers from the TCS Research collection linked by the Insights index; available to rails as `RESEARCH_ITEMS` |
| `src/data/feeds/events.json` | Public TCS events linked by the Insights index; available to rails as `EVENT_ITEMS` |

Each envelope includes `schemaVersion`, `type`, `source`, `refreshedAt` and discovery information. Items share `id`, `type`, `category`, `title`, `description`, `descriptionSource`, `authors`, `href`, `image`, `imageAlt`, `sourceImage`, `publishedAt`, `modifiedAt`, `recencyDate` and `recencySource`. The title links to the original TCS article. These are short descriptions or bounded excerpts, not copies of full articles. Images are optimized local WebP files in `public/assets/feeds/`; `sourceImage` retains the original link. Use imagery only where your TCS content/asset permissions allow it.

Events also carry `startDate`, `endDate` and `location` when verified structured source metadata provides them, otherwise `null`. A page's publication/update date is never presented as its event date. The supplied Insights index initially lists blogs; Research and Events are collected from its linked canonical sections, not inferred from unrelated article keywords. Existing Blogs uses the same bucket rather than a duplicate file. Adding these data buckets does not automatically add new page sections.

`src/data/feeds.js` adapts all buckets through `toArticleCard`, preserving their type and source. Rails currently select a single bucket. A future mixed rail can combine these identically shaped items without changing the collector or card component. The component catalog, mixed grid, and Canvas curated content retain their existing examples. The old homepage `insights.items`/`news.items` text is not the rendered live-feed copy.

Feeds sort by article publication metadata when available. Without it, an explicitly labeled modification/sitemap date is used; the UI calls that date **Updated**, never **Published**. TCS Perspectives is an older editorial archive, so these are the most recent discoverable records in that archive, not necessarily newly published stories. Discovery uses public listings plus sitemap candidates, and records the scan boundary. Upstream metadata accuracy cannot be independently guaranteed.

```sh
npm run content:refresh
npm run content:refresh -- --dry-run
npm run content:refresh -- --if-due
npm run content:test
```

The collector respects TCS robots rules, spaces sequential requests, restricts delivery hosts and redirects, bounds response sizes/timeouts/candidate counts, and validates all five feeds and raster images before writing snapshots. Network/access/rate-limit failures preserve the previous feed files rather than silently replacing current articles with older ones. Missing/removed or incomplete source records can be skipped. Generated images are content-hashed, resized without cropping, and old managed image files are removed only after a successful refresh. Keep manual artwork outside `public/assets/feeds/`.

### Enable automatic refresh

`.github/workflows/refresh-content.yml` checks daily at 06:17 UTC and collects only after four elapsed days since the committed snapshot. Manual **Run workflow** also supports a forced refresh. It runs content tests and a production build, then opens or updates the `automation/tcs-content-refresh` pull request containing only the five JSON feeds and managed images. It does not automatically merge or deploy; review, merge and deploy to publish.

To activate it, commit/push this project and workflow to a GitHub repository's default branch, enable GitHub Actions, and enable **Allow GitHub Actions to create and approve pull requests** in repository Actions settings. The workflow needs `contents: write` and `pull-requests: write`; it uses the built-in `GITHUB_TOKEN`, with no AI API keys or client-side credentials. Organization policy may require approval for the `peter-evans/create-pull-request` action. Scheduled runs depend on GitHub's scheduler and may be delayed. The schedule has been configured locally, not enabled on a remote repository by this change.

## Cards and media

### Content grids

Two grid presentations read the Perspectives, Research and Blogs feeds, so they follow `npm run content:refresh` after a rebuild. Both use four columns on desktop and one below 1024px. Logic lives in `src/lib/contentGrid.js`; the slot list lives in `src/data/contentGrid.js`.

- **Curated grid** (`CuratedGrid`) has no filters or pagination. Edit `CURATED_GRID_SLOTS`: each slot names a feed and a recency `rank` (0 is the newest), so it keeps working when a refresh replaces item ids. Use 8 to 12 slots, which is two or three full rows. A slot with `layout: 'full'` is a full-width feature card, counts as four slots and must start a row. Repeated items, a full-width card mid-row and a trailing partial row are dropped, and the grid is hidden if fewer than two full rows remain.
- **Filtered grid** (`FilteredGrid`) merges the three feeds newest first, with Perspectives, Research and Blogs filters (click an active filter to clear it). It shows at most 36 items, 12 per page, with numbered pagination that is hidden when there is one page.

The filtered grid keeps its state in the URL: `?type=research&page=2`. All and page 1 are omitted, other query parameters and the hash are preserved, invalid values fall back to the defaults, and Back and Forward step through filter and page changes. One filtered grid per page owns `type` and `page`.

Run the grid checks with `node --test src/lib/contentGrid.test.js`.

Add, remove or reorder entries in an `items` array. Use unique titles within each section. The case-study carousel duplicates its source items automatically, so edit each card only once. Grid column counts, animation and card appearance remain controlled by components and CSS.

Theme cards become image cards when `image` is present; omit it for a solid-colour card. `action` and `actionHref` override its default Explore action. Keep labels and overlines in sentence case, preserving names and acronyms.

Put new media under `public/assets/` and reference it as `/assets/your-file.jpg`, not as a computer file path. Existing `imagePosition` values preserve the approved crops; normally leave them unchanged when only editing copy. Absolute HTTPS media URLs also work when the host permits loading them.

The default video `/jaguar_s11_reveal_16x9.mp4` is a reserved reference to the existing bundled root file. For a replacement, put it in `public/assets/` and use `/assets/new-video.mp4`, or use an HTTPS URL. Set `backgroundVideo` to `null` to use the hero image only.

Footer quick links accept either a `prompt` to start a canvas conversation or an `href` for a normal link. `href` takes precedence. Use `\n` in `footer.title` for an intentional line break. Keep existing section `id` values unless you also update every link that points to them.

## Card copy and aspect ratios

Card text uses shared typography tokens with discrete viewport and container-width tiers. Fixed-ratio cards do not visually truncate copy. Keep titles and descriptions concise enough for their card variant; if the full copy does not fit, use the smaller token tier or a flexible card layout rather than hiding text behind a line clamp. Avoid hard character caps because the same text wraps differently across fonts and widths.

- 2:3 theme/stat cards and 1:1 Learning/Value cards use shared heading/body sizes that reduce at compact card widths.
- Keep single-value statistic text short enough to fit on one line; the statistic size follows the responsive type tokens.
- History timeline cards and article/case-study cards wrap and grow within their scrolling layouts.

Article, case-study, feature, report, news, and Canvas copy is not limited to a fixed card aspect ratio. Let those layouts wrap or grow naturally. The exception is article cards in the four-column slider and the content grids, which show at most three lines of title and three lines of description at a fixed card height; keep titles and descriptions meaningful in their first three lines.

## Colours and themes

`src/tokens.css` owns the colour palette and light/dark semantic tokens. The `--ds-*` values come from the variables bound to the TCS Figma frame, including Background/Brand/Accessible, Background/Brand/Default Hover, Controls/Surface/Rest, and Text/Neutral/Secondary. Supporting artwork colours and overlays use separate palette tokens. Dark mode maps the existing palette to semantic roles; it does not change image assets or invert branded cards.

Use `var(--color-surface)`, `var(--color-surface-secondary)`, `var(--color-text)`, and `var(--color-text-secondary)` for theme-responsive surfaces and copy. Use explicit on-brand or palette tokens for copy over brand artwork. Content colour fields also accept token references, such as `"backgroundColor": "var(--ds-brand-accessible)"`; keep colour literals in the token file rather than adding them to JSON, JSX, or component styles.

The sun/moon switch at the top right changes the site theme. The initial theme follows the device preference unless a choice is saved in browser storage under `tcs.theme`. The choice persists across pages and reloads. Buttons and pills size to their contents, wrapping or constraining long labels when space is limited.

Theme preference tests run with `node --test src/lib/theme.test.js`. Check both themes on mobile and desktop when changing colours or artwork.

## What We Do page

`/what-we-do` uses `src/data/whatWeDo.json` for its hero, introductory statements, five capability chapters, autonomy model, and impact-section settings. The impact carousel reuses the shared feature-card content and shows ITVX, Bekaert, and Tata Motors in that order. Its ITVX background is the original Figma image stored locally; existing Components-page assets are not replaced.

`PillarScroll` pins one viewport while native page scrolling advances through all five chapters. Its arrow controls navigate the same scroll positions and support keyboard activation. There is no wheel interception or nested vertical scrolling. Viewports below 800px high and reduced-motion preferences use a normal stacked layout so long copy and capability links remain accessible. Capability pills and autonomy actions open contextual Canvas prompts.

The pillar artwork is a live two-dimensional SVG isometric scene, based on the Figma linework, not a series of image swaps. `src/lib/pillarDiagram.js` defines five layouts in chapter order: infrastructure racks, model/data layers, an orchestration grid, connected agents, and real-world interfaces/robotics/operations. `PillarDiagram` retains the same nodes while their positions and route paths interpolate using the existing reveal duration/easing tokens. Blue signal dashes pause offscreen. Stacked and reduced-motion modes render the matching static illustration beside each chapter. Keep layout order aligned with the five chapter IDs when changing the story. The hero reuses `PillarDiagram` in looping mode behind its headline, without the original raster backgrounds. It advances every seven reveal-duration units, pauses offscreen or while the document is hidden, and stays static for reduced motion.

The page reuses `HeroHeader`, `FeatureCardCarousel`, `FloatingPromptBar`, and `Footer`, including current full-viewport header sizing, glass prompt behavior, and the shared footer reveal. Typography and colours map to the existing CSS tokens; no page-specific type scale or palette is introduced. The new route is explicitly registered in `src/main.jsx`; unknown paths retain the existing homepage fallback.

Run the page's focused checks with `node --test src/lib/pillarScroll.test.js src/data/content.test.js`, and verify desktop/mobile scrolling and the reduced-motion layout after changing chapter copy.

## Validate before publishing

Use double quotes, no comments, and no trailing commas. JSX or HTML in text fields is not rendered as markup.

```sh
node --test src/data/homepage.test.js
npm run build
```

The checks cover required sections, unique anchors and card titles, local media paths, supported links and valid homepage anchor targets. They cannot verify that an external URL is available or that new editorial copy fits every card, so review desktop and mobile after large content changes. Keep API keys and private data out of this public content file.