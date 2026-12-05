import { controllers } from '#generated/controllers'
import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'

const group = router.group(() => {
  router
    .group(() => {
      router.get('signup', [controllers.web.NewAccount, 'create']).as('new_account')
      router.post('signup', [controllers.web.NewAccount, 'store']).as('new_account.store')

      router.get('login', [controllers.web.Session, 'create']).as('login')
      router.post('login', [controllers.web.Session, 'store']).as('session.store')
    })
    .use(middleware.guest())

  // kept out of guest() so a logged in user can still start a new sign in
  router.get('auth/oidc/redirect', [controllers.web.OidcAuth, 'redirect']).as('oidc.redirect')
  router.get('auth/oidc/callback', [controllers.web.OidcAuth, 'callback']).as('oidc.callback')

  router
    .group(() => {
      router.get('/', [controllers.web.Library, 'index']).as('home')
      router.post('logout', [controllers.web.Session, 'destroy'])
      router.get('catalog/search', [controllers.web.CatalogSearch, 'index']).as('catalog.search')
      router.get('library', [controllers.web.Library, 'index'])
      router.get('library/movies', [controllers.web.Movies, 'index']).as('library.movies.index')
      router.get('library/series', [controllers.web.Series, 'index']).as('library.series.index')
      router.get('library/series/:id', [controllers.web.Series, 'show']).as('library.series.show')
      router.get('settings', [controllers.web.Settings, 'index']).as('settings')
    })
    .use(middleware.auth())
})

group.as('app').prefix('/app')
