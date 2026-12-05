import { type events } from '#generated/events'
import Movie from '#models/movie'
import UserSettings from '#models/user_settings'
import RadarrProviderDriver from '#providers/radarr/drivers/radarr_driver'
import encryption from '@adonisjs/core/services/encryption'
import logger from '@adonisjs/core/services/logger'

type Event = InstanceType<typeof events.MovieWatched>

export default class DeleteRadarrMovieFile {
  async handle(event: Event) {
    if (event.$trx) {
      event.$trx.after('commit', () => void this.deleteMovieFile(event))
      return
    }

    void this.deleteMovieFile(event)
  }

  async deleteMovieFile(event: Event) {
    const settings = await UserSettings.findBy('userId', event.userId)
    const radarrApiKey = settings?.radarrApiKey
    if (!settings?.radarrConfigured || !settings.radarrUrl || !radarrApiKey) return

    if (!event.deleteFile) {
      if (!settings?.activeProviderActions.deleteRadarrMovieFiles) return
    }

    const movie = await Movie.query()
      .where('id', event.watched.libraryEntryId)
      .where('userId', event.userId)
      .firstOrFail()

    try {
      const apiKey = encryption.decrypt(radarrApiKey) as string
      if (!apiKey) return

      await new RadarrProviderDriver({
        baseUrl: settings.radarrUrl,
        apiKey,
      }).deleteMovieFileByCatalogProviderId(movie.providerId)
    } catch (error) {
      logger.error(
        {
          err: error,
          userId: event.userId,
          libraryEntryId: event.watched.libraryEntryId,
          catalogProviderId: movie.providerId,
        },
        'Radarr movie file deletion failed'
      )
    }
  }
}
