import HeroHeader from './HeroHeader.jsx';

export default {
  title: 'Components/HeroHeader',
  component: HeroHeader,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    onMenu: { action: 'open menu' },
  },
};

export const TCSHomepage = {
  args: {
    id: 'tcs-home',
    logoHref: '#tcs-home',
    eyebrow: 'Infrastructure to Intelligence',
    title: 'We help brands turn AI ambition into competitive advantage',
    backgroundImage: '/assets/hero-header.png',
    emblemImage: '/assets/hero-emblem.svg',
    ctaLabel: 'Transform your business',
    ctaHref: '#transformation',
  },
};

export const CloudModernisation = {
  args: {
    id: 'cloud-modernisation',
    logoHref: '#cloud-modernisation',
    eyebrow: 'Cloud modernisation',
    title: 'Modernise the cloud. Power what’s next.',
    description: 'Build a resilient foundation for faster, more intelligent business.',
    backgroundImage: '/assets/theme-asset-02.png',
    emblemImage: null,
    ctaLabel: 'Explore cloud services',
    ctaHref: '#services',
  },
};