export interface NavItem {
  text: string;
  to: string;
  scrollsToContact?: boolean;
}

// Explicitly avoids the /work tab and routes directly through Home -> Playground -> About -> Contact
export const NAV_ITEMS: NavItem[] = [
  { text: 'HOME', to: '/' },
  { text: 'PLAYGROUND', to: '/playground' },
  { text: 'ABOUT', to: '/about' },
  { text: 'CONTACT', to: '#contact', scrollsToContact: true },
];

export const NEXT_PAGE_MAP: Record<string, { text: string; to: string }> = {
  '/': { text: 'Playground', to: '/playground' },
  '/home': { text: 'Playground', to: '/playground' },
  '/playground': { text: 'About', to: '/about' },
  '/about': { text: 'Home', to: '/' },
  '/work': { text: 'Playground', to: '/playground' },
};

export const SOCIAL_LINKS = [
  { text: 'GitHub', href: 'https://github.com/adarshofficial560-ux' },
  { text: 'LinkedIn', href: 'https://www.linkedin.com/in/adarsh-kumar-5734a8372/' },
  { text: 'X', href: '/', internal: true },
  { text: 'Playground', href: '/playground', internal: true },
];
