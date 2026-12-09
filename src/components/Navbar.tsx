import type { AppRoute } from '../types/phrenology';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (next: AppRoute) => void;
}

export function Navbar({ route, onNavigate }: NavbarProps) {
  const isHome = route === 'home';

  return (
    <header
      className={`${
        isHome
          ? 'fixed top-0 inset-x-0 z-40 h-14 bg-gradient-to-b from-black/85 via-black/40 to-transparent border-b border-transparent'
          : 'sticky top-0 z-40 h-14 border-b bg-black/90 border-white/[0.08] backdrop-blur-md'
      } text-neutral-100`}
    >
      <div
        className={`${
          isHome ? 'max-w-[1400px] px-5 sm:px-10 lg:px-14' : 'max-w-6xl px-4 sm:px-6'
        } mx-auto h-full flex items-center justify-between gap-4 sm:gap-8`}
      >
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          phrenology.app
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary"
          className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium"
        >
          {(
            [
              { id: 'home', label: 'Product', href: '#/' },
              { id: 'scan', label: 'Scanner', href: '#/scan' },
              { id: 'about', label: 'About', href: '#/about' },
            ] as const
          ).map((item) => {
            const active = route === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                aria-current={active ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                  active
                    ? 'border-white text-white'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <a
          href="#/scan"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('scan');
          }}
          className="hidden sm:inline-flex items-center justify-center px-4 py-1.5 text-xs font-semibold rounded-lg bg-white text-black hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Try Scanner
        </a>
      </div>
    </header>
  );
}
