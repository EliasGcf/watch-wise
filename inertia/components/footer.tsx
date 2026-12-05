import { NavLink } from '~/components/nav_link'
import { HomeIcon } from '~/components/ui/home_icon'
import { SearchIcon } from '~/components/ui/search_icon'
import { SettingsIcon } from '~/components/ui/settings_icon'
import { ClapIcon } from '~/components/ui/clap'
import { TvIcon } from '~/components/ui/tv_icon'

const LINKS = {
  className: 'data-current:text-primary p-3',
  items: [
    {
      route: 'app.home',
      icon: HomeIcon,
    },
    {
      route: 'app.library.movies.index',
      icon: ClapIcon,
    },
    {
      route: 'app.library.series.index',
      icon: TvIcon,
    },
    {
      route: 'app.catalog.search',
      icon: SearchIcon,
    },
    {
      route: 'app.settings',
      icon: SettingsIcon,
    },
  ],
} as const

function FooterNavLink({ link }: { link: (typeof LINKS.items)[number] }) {
  const icon =
    link.route === 'app.home' ? (
      <HomeIcon ref={null} />
    ) : link.route === 'app.settings' ? (
      <SettingsIcon ref={null} />
    ) : link.route === 'app.catalog.search' ? (
      <SearchIcon ref={null} />
    ) : link.route === 'app.library.movies.index' ? (
      <ClapIcon ref={null} size={24} />
    ) : (
      <TvIcon ref={null} />
    )

  return (
    <NavLink key={link.route} route={link.route} className={LINKS.className}>
      {icon}
    </NavLink>
  )
}

export function Footer() {
  return (
    <footer className="md:hidden border-t bg-background/95 backdrop-blur px-3 py-2 pb-[max(0.5rem,calc(env(safe-area-inset-bottom)-0.625rem))]">
      <nav className="flex justify-between">
        {LINKS.items.map((link) => (
          <FooterNavLink key={link.route} link={link} />
        ))}
      </nav>
    </footer>
  )
}
