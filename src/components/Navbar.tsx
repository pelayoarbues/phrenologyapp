import type { AppRoute } from '../types/phrenology';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (next: AppRoute) => void;
}

export function Navbar({ route, onNavigate }: NavbarProps) {
  const isAbout = route === 'about';

  return (
    <header
      className={`sticky top-0 z-40 h-14 border-b backdrop-blur-md transition-colors duration-200 ${
        isAbout
          ? 'bg-[#F7F5F0]/92 border-stone-300/80 text-stone-900'
          : 'bg-[#060911]/90 border-slate-800/80 text-slate-100'
      }`}
    >
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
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
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? isAbout
                      ? 'border-stone-900 text-stone-950'
                      : 'border-cyan-400 text-white'
                    : isAbout
                      ? 'border-transparent text-stone-600 hover:text-stone-950'
                      : 'border-transparent text-slate-400 hover:text-white'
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
          className={`hidden sm:inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            isAbout
              ? 'bg-stone-900 text-stone-50 hover:bg-stone-800'
              : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
          }`}
        >
          Try Scanner
        </a>
      </div>
    </header>
  );
}
