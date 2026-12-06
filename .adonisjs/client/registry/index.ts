/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'api.hello': {
    methods: ["GET","HEAD"],
    pattern: '/api/hello',
    tokens: [[0,"api"],[0,"hello"]],
    types: placeholder as Registry['api.hello']['types'],
  },
  'api.library.store': {
    methods: ["POST"],
    pattern: '/api/library',
    tokens: [[0,"api"],[0,"library"]],
    types: placeholder as Registry['api.library.store']['types'],
  },
  'api.user.update': {
    methods: ["PATCH"],
    pattern: '/api/user',
    tokens: [[0,"api"],[0,"user"]],
    types: placeholder as Registry['api.user.update']['types'],
  },
  'api.cache.tmdb.clear': {
    methods: ["DELETE"],
    pattern: '/api/cache/tmdb',
    tokens: [[0,"api"],[0,"cache"],[0,"tmdb"]],
    types: placeholder as Registry['api.cache.tmdb.clear']['types'],
  },
  'api.user.settings.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/user/settings',
    tokens: [[0,"api"],[0,"user"],[0,"settings"]],
    types: placeholder as Registry['api.user.settings.show']['types'],
  },
  'api.user.settings.update': {
    methods: ["PATCH"],
    pattern: '/api/user/settings',
    tokens: [[0,"api"],[0,"user"],[0,"settings"]],
    types: placeholder as Registry['api.user.settings.update']['types'],
  },
  'api.settings.oidc.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/settings/oidc',
    tokens: [[0,"api"],[0,"settings"],[0,"oidc"]],
    types: placeholder as Registry['api.settings.oidc.show']['types'],
  },
  'api.settings.oidc.update': {
    methods: ["PATCH"],
    pattern: '/api/settings/oidc',
    tokens: [[0,"api"],[0,"settings"],[0,"oidc"]],
    types: placeholder as Registry['api.settings.oidc.update']['types'],
  },
  'api.library.destroy': {
    methods: ["DELETE"],
    pattern: '/api/library/:id',
    tokens: [[0,"api"],[0,"library"],[1,"id"]],
    types: placeholder as Registry['api.library.destroy']['types'],
  },
  'api.library.movies.watch': {
    methods: ["POST"],
    pattern: '/api/library/movies/:id/watch',
    tokens: [[0,"api"],[0,"library"],[0,"movies"],[1,"id"],[0,"watch"]],
    types: placeholder as Registry['api.library.movies.watch']['types'],
  },
  'api.library.movies.unwatch': {
    methods: ["DELETE"],
    pattern: '/api/library/movies/:id/watch',
    tokens: [[0,"api"],[0,"library"],[0,"movies"],[1,"id"],[0,"watch"]],
    types: placeholder as Registry['api.library.movies.unwatch']['types'],
  },
  'api.library.series.seasons.episodes': {
    methods: ["GET","HEAD"],
    pattern: '/api/library/series/:id/seasons/:season/episodes',
    tokens: [[0,"api"],[0,"library"],[0,"series"],[1,"id"],[0,"seasons"],[1,"season"],[0,"episodes"]],
    types: placeholder as Registry['api.library.series.seasons.episodes']['types'],
  },
  'api.library.series.seasons.watch': {
    methods: ["POST"],
    pattern: '/api/library/series/:id/seasons/:season/watch',
    tokens: [[0,"api"],[0,"library"],[0,"series"],[1,"id"],[0,"seasons"],[1,"season"],[0,"watch"]],
    types: placeholder as Registry['api.library.series.seasons.watch']['types'],
  },
  'api.library.series.watch': {
    methods: ["POST"],
    pattern: '/api/library/series/:id/watch',
    tokens: [[0,"api"],[0,"library"],[0,"series"],[1,"id"],[0,"watch"]],
    types: placeholder as Registry['api.library.series.watch']['types'],
  },
  'api.library.series.episodes.watch_before': {
    methods: ["POST"],
    pattern: '/api/library/series/:id/seasons/:season/episodes/:episode/watch-before',
    tokens: [[0,"api"],[0,"library"],[0,"series"],[1,"id"],[0,"seasons"],[1,"season"],[0,"episodes"],[1,"episode"],[0,"watch-before"]],
    types: placeholder as Registry['api.library.series.episodes.watch_before']['types'],
  },
  'api.library.series.episodes.watch': {
    methods: ["POST"],
    pattern: '/api/library/series/:id/seasons/:season/episodes/:episode/watch',
    tokens: [[0,"api"],[0,"library"],[0,"series"],[1,"id"],[0,"seasons"],[1,"season"],[0,"episodes"],[1,"episode"],[0,"watch"]],
    types: placeholder as Registry['api.library.series.episodes.watch']['types'],
  },
  'api.library.series.episodes.unwatch': {
    methods: ["DELETE"],
    pattern: '/api/library/series/:id/seasons/:season/episodes/:episode/watch',
    tokens: [[0,"api"],[0,"library"],[0,"series"],[1,"id"],[0,"seasons"],[1,"season"],[0,"episodes"],[1,"episode"],[0,"watch"]],
    types: placeholder as Registry['api.library.series.episodes.unwatch']['types'],
  },
  'api.webhooks.seerr': {
    methods: ["POST"],
    pattern: '/api/webhooks/seerr',
    tokens: [[0,"api"],[0,"webhooks"],[0,"seerr"]],
    types: placeholder as Registry['api.webhooks.seerr']['types'],
  },
  'app.new_account': {
    methods: ["GET","HEAD"],
    pattern: '/app/signup',
    tokens: [[0,"app"],[0,"signup"]],
    types: placeholder as Registry['app.new_account']['types'],
  },
  'app.new_account.store': {
    methods: ["POST"],
    pattern: '/app/signup',
    tokens: [[0,"app"],[0,"signup"]],
    types: placeholder as Registry['app.new_account.store']['types'],
  },
  'app.login': {
    methods: ["GET","HEAD"],
    pattern: '/app/login',
    tokens: [[0,"app"],[0,"login"]],
    types: placeholder as Registry['app.login']['types'],
  },
  'app.session.store': {
    methods: ["POST"],
    pattern: '/app/login',
    tokens: [[0,"app"],[0,"login"]],
    types: placeholder as Registry['app.session.store']['types'],
  },
  'app.oidc.redirect': {
    methods: ["GET","HEAD"],
    pattern: '/app/auth/oidc/redirect',
    tokens: [[0,"app"],[0,"auth"],[0,"oidc"],[0,"redirect"]],
    types: placeholder as Registry['app.oidc.redirect']['types'],
  },
  'app.oidc.callback': {
    methods: ["GET","HEAD"],
    pattern: '/app/auth/oidc/callback',
    tokens: [[0,"app"],[0,"auth"],[0,"oidc"],[0,"callback"]],
    types: placeholder as Registry['app.oidc.callback']['types'],
  },
  'app.home': {
    methods: ["GET","HEAD"],
    pattern: '/app',
    tokens: [[0,"app"]],
    types: placeholder as Registry['app.home']['types'],
  },
  'app.session.destroy': {
    methods: ["POST"],
    pattern: '/app/logout',
    tokens: [[0,"app"],[0,"logout"]],
    types: placeholder as Registry['app.session.destroy']['types'],
  },
  'app.catalog.search': {
    methods: ["GET","HEAD"],
    pattern: '/app/catalog/search',
    tokens: [[0,"app"],[0,"catalog"],[0,"search"]],
    types: placeholder as Registry['app.catalog.search']['types'],
  },
  'app.library.index': {
    methods: ["GET","HEAD"],
    pattern: '/app/library',
    tokens: [[0,"app"],[0,"library"]],
    types: placeholder as Registry['app.library.index']['types'],
  },
  'app.library.movies.index': {
    methods: ["GET","HEAD"],
    pattern: '/app/library/movies',
    tokens: [[0,"app"],[0,"library"],[0,"movies"]],
    types: placeholder as Registry['app.library.movies.index']['types'],
  },
  'app.library.series.index': {
    methods: ["GET","HEAD"],
    pattern: '/app/library/series',
    tokens: [[0,"app"],[0,"library"],[0,"series"]],
    types: placeholder as Registry['app.library.series.index']['types'],
  },
  'app.library.series.show': {
    methods: ["GET","HEAD"],
    pattern: '/app/library/series/:id',
    tokens: [[0,"app"],[0,"library"],[0,"series"],[1,"id"]],
    types: placeholder as Registry['app.library.series.show']['types'],
  },
  'app.settings': {
    methods: ["GET","HEAD"],
    pattern: '/app/settings',
    tokens: [[0,"app"],[0,"settings"]],
    types: placeholder as Registry['app.settings']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
