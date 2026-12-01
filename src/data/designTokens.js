export const COLOUR_GROUPS = [
  { title: 'Brand', tokens: ['ds-brand-accessible', 'ds-brand-default', 'ds-brand-hover'] },
  {
    title: 'Neutrals',
    tokens: ['ds-neutral-white', 'ds-neutral-default', 'ds-neutral-100', 'ds-neutral-text', 'ds-neutral-muted', 'ds-neutral-secondary', 'ds-controls-border', 'ds-controls-surface', 'ds-border-default'],
  },
  {
    title: 'Palette',
    tokens: ['palette-black', 'palette-blue-light', 'palette-blue-muted', 'palette-blue-deep', 'palette-teal-deep', 'palette-hero', 'palette-image-placeholder', 'palette-error', 'palette-error-light', 'ds-warning-default'],
  },
  {
    title: 'Semantic: surfaces and text (change in dark mode)',
    tokens: ['color-surface', 'color-surface-secondary', 'color-surface-tertiary', 'color-surface-hover', 'color-surface-hover-subtle', 'color-text', 'color-text-secondary', 'color-text-muted', 'color-border', 'color-border-strong', 'color-control-surface', 'color-control-text'],
  },
  {
    title: 'Semantic: brand, status and inverse',
    tokens: ['color-brand', 'color-brand-hover', 'color-brand-subtle', 'color-link', 'color-focus', 'color-error', 'color-on-brand', 'color-inverse-surface', 'color-inverse-text', 'color-inverse-secondary'],
  },
];

// Values are read live, so they follow the breakpoint the page is currently at.
export const SPACING_TOKENS = [
  { token: 'page-gutter', use: 'Left and right page margin' },
  { token: 'page-block-padding', use: 'Top and bottom padding of full-width blocks' },
  { token: 'collection-section-block-padding', use: 'Top and bottom padding of collection sections' },
  { token: 'section-header-content-gap', use: 'Gap between a section heading and its content' },
  { token: 'collection-section-item-gap', use: 'Gap between cards and columns' },
  { token: 'footer-title-top-padding', use: 'Space above the footer title' },
  { token: 'radius-image', use: 'Image and card corner radius', radius: true },
];

export const BREAKPOINTS = [
  { label: 'Desktop', range: 'Above 1023px', gutter: '100px' },
  { label: 'Tablet', range: '641px to 1023px', gutter: '64px' },
  { label: 'Mobile', range: '640px and below', gutter: '14px' },
];

export const TYPE_STYLES = [
  { name: 'Display 1', modifier: 'display-1', sample: 'Let\u2019s make big things happen' },
  { name: 'Display 2', modifier: 'display-2', sample: 'We help brands turn AI ambition into competitive advantage' },
  { name: 'Display 3', modifier: 'display-3', sample: 'Power the next era of cloud.' },
  { name: 'Heading 1', modifier: 'heading-1', sample: 'Modernise your cloud. Accelerate what comes next.' },
  { name: 'Heading 2', modifier: 'heading-2', sample: 'Build a smarter cloud foundation.' },
  { name: 'Heading 3', modifier: 'heading-3', sample: 'Modernise the cloud. Power what\u2019s next.' },
  { name: 'Heading 4', modifier: 'heading-4', sample: 'Building a powerful remote workforce' },
  { name: 'Heading 5', modifier: 'heading-5', sample: 'A compact heading' },
  { name: 'Body large', modifier: 'body-large', sample: 'Turn bold ideas into real-world outcomes with the right mix of people, process and technology.' },
  { name: 'Body', modifier: 'body', sample: 'As enterprises move beyond simple copilots to fully autonomous agentic clusters, the traditional corporate hierarchy is shifting.' },
  { name: 'Body small', modifier: 'body-small', sample: 'AI | 4 min read' },
  { name: 'Label', modifier: 'label', sample: 'CLOUD MODERNISATION' },
  { name: 'Statistic', modifier: 'statistic-value', sample: '72%', statistic: true },
];
