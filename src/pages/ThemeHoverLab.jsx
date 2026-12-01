import { ThemeCard } from '../components/Cards/Cards.jsx';
import FourColumnSlider from '../components/FourColumnSlider/FourColumnSlider.jsx';
import GlowOutline, { WIDE_HALO } from '../components/GlowOutline/GlowOutline.jsx';
import ringImage from '../../Screenshot 2026-11-20 at 15.16.10.png';
import orbVideo from '../../orb-thinking-1080x1080-60fps 1.mp4';
import './ThemeHoverLab.css';

// TEMP: hover ideas for the three theme cards. Delete this file, its CSS and the import in PlaygroundPage.jsx once a direction is chosen.
const COPY = {
  eyebrow: 'AI adoption',
  title: 'Reimagine banking with the power of agentic AI',
  description: 'Empower banking teams and deepen customer connections with agentic AI.',
};
const BLOCK = {
  ...COPY,
  backgroundColor: 'var(--palette-blue-muted)', labelColor: 'var(--ds-neutral-secondary)', headingColor: 'var(--ds-neutral-white)', bodyColor: 'var(--ds-neutral-white)',
};
const IMAGE = { ...COPY, image: '/assets/theme-agentic-banking.png' };

const RAIL = [
  { key: 'frost', hover: 'image-frost', variant: 'image', item: IMAGE },
  {
    key: 'wash', hover: 'block-wash', variant: 'block', item: {
      ...BLOCK,
      eyebrow: 'Cloud transformation',
      title: 'Build a foundation for what comes next',
      description: 'Connect cloud, data and applications to help your business adapt and grow.',
    },
  },
  {
    key: 'glow', hover: 'half-glow', variant: 'half', item: {
      ...IMAGE,
      eyebrow: 'Customer experience',
      title: 'Make every customer connection count',
      description: 'Turn insight into more personal experiences at every step of the journey.',
    },
  },
  {
    key: 'frost-ring', hover: 'image-frost', variant: 'image', item: {
      ...IMAGE,
      image: ringImage,
      video: orbVideo,
      eyebrow: 'Cyber resilience',
      title: 'Move forward with confidence in a connected world',
      description: 'Protect what matters and build the resilience to embrace new opportunities.',
    },
  },
];

const GROUPS = [
  {
    id: 'block', title: 'No image (block colour)', variant: 'block', item: BLOCK,
    ideas: [
      ['lift', 'Lift and sheen', 'Card rises with a soft shadow and a light sheen; the button slides in.'],
      ['glow', 'Glow halo', 'The blue and yellow halo runs round the edge, as on the pills.'],
      ['wash', 'Gradient wash', 'Blue and yellow light bleeds up from the bottom corners.'],
      ['invert', 'Invert', 'Fades to the white surface with dark copy.'],
      ['bar', 'Accent bar', 'A gradient bar draws along the base and the copy lifts.'],
    ],
  },
  {
    id: 'image', title: 'Full image', variant: 'image', item: IMAGE,
    ideas: [
      ['zoom', 'Zoom and darken', 'Image pushes in while the overlay deepens for contrast.'],
      ['frost', 'Frost blur', 'Image softens behind the copy, like frosted glass.'],
      ['scrim', 'Scrim rise', 'A dark gradient rises from the base behind the copy.'],
      ['glow', 'Glow halo', 'The blue and yellow halo runs round the edge.'],
      ['pan', 'Slow pan', 'Image zooms and drifts slowly while hovered.'],
    ],
  },
  {
    id: 'half', title: 'Half image', variant: 'half', item: IMAGE,
    ideas: [
      ['zoom', 'Zoom and drift', 'Image pushes in and shifts its focus upward.'],
      ['tint', 'Tint and lift', 'Card lifts, picks up a brand tint and the title turns to the link colour.'],
      ['pill', 'Explore pill', 'An Explore pill slides up over the image.'],
      ['glow', 'Glow halo', 'The blue and yellow halo runs round the edge.'],
      ['badge', 'Arrow badge', 'A round arrow badge turns in and the title underlines.'],
    ],
  },
];

export default function ThemeHoverLab() {
  return (
    <section className="theme-hover-lab" id="theme-hover-lab" aria-labelledby="theme-hover-lab-title">
      <h2 id="theme-hover-lab-title">Theme card hover ideas (temporary)</h2>
      <p className="theme-hover-lab__intro">Five hover treatments for each theme card. Hover or tab into a card to compare. On touch devices the cards keep their current always-visible state.</p>
      {GROUPS.map(group => (
        <div className="theme-hover-lab__group" key={group.id}>
          <h3>{group.title}</h3>
          <div className="theme-hover-lab__grid">
            {group.ideas.map(([id, name, note], index) => (
              <figure className="theme-hover-lab__item" key={id}>
                <div className="theme-hover-lab__frame" data-hover={`${group.id}-${id}`}>
                  <ThemeCard item={group.item} variant={group.variant} />
                  {id === 'glow' && <GlowOutline {...WIDE_HALO} radius={16} />}
                </div>
                <figcaption><strong>{index + 1}. {name}</strong><span>{note}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

export function ThemeCardRail() {
  return (
    <section className="theme-hover-lab theme-hover-lab--rail" aria-labelledby="theme-card-rail-title">
      <h2 id="theme-card-rail-title">Theme card rail (temporary)</h2>
      <FourColumnSlider
        id="theme-card-rail"
        title="Theme card rail"
        showHeading={false}
        items={RAIL}
        renderItem={entry => (
          <div className="theme-hover-lab__frame four-column-slider__card" data-hover={entry.hover} key={entry.key}>
            <ThemeCard item={entry.item} variant={entry.variant} />
            {entry.hover.endsWith('-glow') && <GlowOutline {...WIDE_HALO} radius={16} />}
          </div>
        )}
      />
    </section>
  );
}
