import { UserSettingSchema } from '#database/schema'
import User from '#models/user'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class UserSettings extends UserSettingSchema {
  static table = 'user_settings'

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  get activeProviderActions() {
    return {
      deleteSonarrEpisodeFiles: Boolean(this.deleteSonarrEpisodeFiles) && this.sonarrConfigured,
      deleteRadarrMovieFiles: Boolean(this.deleteRadarrMovieFiles) && this.radarrConfigured,
    }
  }

  get providerAvailability() {
    return {
      sonarr: this.sonarrConfigured,
      radarr: this.radarrConfigured,
    }
  }

  get sonarrConfigured() {
    return Boolean(this.sonarrUrl && this.sonarrApiKey)
  }
  get radarrConfigured() {
    return Boolean(this.radarrUrl && this.radarrApiKey)
  }
}
