import type UserSettings from '#models/user_settings'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class UserSettingsTransformer extends BaseTransformer<UserSettings> {
  toObject() {
    return {
      deleteSonarrEpisodeFiles: Boolean(this.resource.deleteSonarrEpisodeFiles),
      deleteRadarrMovieFiles: Boolean(this.resource.deleteRadarrMovieFiles),
      sonarrUrl: this.resource.sonarrUrl,
      sonarrConfigured: this.resource.sonarrConfigured,
      radarrUrl: this.resource.radarrUrl,
      radarrConfigured: this.resource.radarrConfigured,
      activeProviderActions: this.resource.activeProviderActions,
      providerAvailability: this.resource.providerAvailability,
      seerrUrl: this.resource.seerrUrl ?? null,
      seerrHasSecret: Boolean(this.resource.seerrAuthHeader),
      seerrRequester: this.resource.seerrRequester ?? null,
    }
  }
}
