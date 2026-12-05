import { type events } from '#generated/events'
import Serie from '#models/serie'
import UserSettings from '#models/user_settings'
import SonarrProviderDriver from '#providers/sonarr/drivers/sonarr_driver'
import encryption from '@adonisjs/core/services/encryption'
import logger from '@adonisjs/core/services/logger'

type Event = InstanceType<typeof events.EpisodeWatched>

export default class DeleteSonarrEpisodeFile {
  handle(event: Event) {
    if (event.$trx) {
      event.$trx.after('commit', () => void this.deleteEpisodeFile(event))
      return
    }

    void this.deleteEpisodeFile(event)
  }

  async deleteEpisodeFile(event: Event) {
    const settings = await UserSettings.findBy('userId', event.userId)
    const sonarrApiKey = settings?.sonarrApiKey
    if (!settings?.sonarrConfigured || !settings.sonarrUrl || !sonarrApiKey) return

    if (!event.deleteFile) {
      if (!settings?.activeProviderActions.deleteSonarrEpisodeFiles) return
    }

    const serie = await Serie.query()
      .where('id', event.watched.libraryEntryId)
      .where('userId', event.userId)
      .firstOrFail()

    try {
      const apiKey = encryption.decrypt(sonarrApiKey) as string
      if (!apiKey) return

      await new SonarrProviderDriver({
        baseUrl: settings.sonarrUrl,
        apiKey,
      }).deleteEpisodeFileByCatalogProviderId(
        serie.providerId,
        event.watched.season,
        event.watched.episode
      )
    } catch (error) {
      logger.error(
        {
          err: error,
          userId: event.userId,
          libraryEntryId: event.watched.libraryEntryId,
          catalogProviderId: serie.providerId,
          season: event.watched.season,
          episode: event.watched.episode,
        },
        'Sonarr episode file deletion failed'
      )
    }
  }
}
