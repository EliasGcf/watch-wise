import UserSettingsTransformer from '#transformers/user_settings_transformer'
import { updateUserSettingsValidator } from '#validators/user_settings'
import encryption from '@adonisjs/core/services/encryption'
import type { HttpContext } from '@adonisjs/core/http'

export default class UserSettingsController {
  async show({ auth, serialize }: HttpContext) {
    return serialize(UserSettingsTransformer.transform(await auth.user!.getSettings()))
  }

  async update({ auth, request, response, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateUserSettingsValidator)
    const errors = []

    const settings = await auth.user!.getSettings()
    const sonarrUrl = payload.disconnectSonarr ? null : (payload.sonarrUrl ?? settings.sonarrUrl)
    const sonarrApiKey = payload.disconnectSonarr
      ? null
      : payload.sonarrApiKey
        ? encryption.encrypt(payload.sonarrApiKey)
        : settings.sonarrApiKey
    const radarrUrl = payload.disconnectRadarr ? null : (payload.radarrUrl ?? settings.radarrUrl)
    const radarrApiKey = payload.disconnectRadarr
      ? null
      : payload.radarrApiKey
        ? encryption.encrypt(payload.radarrApiKey)
        : settings.radarrApiKey

    if (payload.deleteSonarrEpisodeFiles !== undefined && !(sonarrUrl && sonarrApiKey)) {
      errors.push({ field: 'deleteSonarrEpisodeFiles', message: 'Sonarr is not available.' })
    }

    if (payload.deleteRadarrMovieFiles !== undefined && !(radarrUrl && radarrApiKey)) {
      errors.push({ field: 'deleteRadarrMovieFiles', message: 'Radarr is not available.' })
    }

    if (errors.length > 0) return response.unprocessableEntity({ errors })

    if (payload.deleteSonarrEpisodeFiles !== undefined)
      settings.deleteSonarrEpisodeFiles = payload.deleteSonarrEpisodeFiles
    if (payload.deleteRadarrMovieFiles !== undefined)
      settings.deleteRadarrMovieFiles = payload.deleteRadarrMovieFiles
    settings.sonarrUrl = sonarrUrl
    settings.sonarrApiKey = sonarrApiKey
    settings.radarrUrl = radarrUrl
    settings.radarrApiKey = radarrApiKey
    await settings.save()

    return serialize(UserSettingsTransformer.transform(settings))
  }
}
