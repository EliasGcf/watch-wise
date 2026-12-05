import UserSettingsTransformer from '#transformers/user_settings_transformer'
import UserSettings from '#models/user_settings'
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
    const seerrUrl = payload.disconnectSeerr
      ? null
      : payload.seerrUrl === undefined
        ? settings.seerrUrl
        : payload.seerrUrl
    const seerrRequester = payload.disconnectSeerr
      ? null
      : payload.seerrRequester === undefined
        ? settings.seerrRequester
        : payload.seerrRequester?.trim().toLowerCase() || null

    const seerrAuthHeader = payload.disconnectSeerr
      ? null
      : payload.seerrAuthHeader
        ? encryption.encrypt(payload.seerrAuthHeader)
        : settings.seerrAuthHeader

    if (seerrRequester) {
      const existingRequester = await UserSettings.query()
        .where('seerrRequester', seerrRequester)
        .whereNot('userId', auth.user!.id)
        .first()
      if (existingRequester) {
        errors.push({
          field: 'seerrRequester',
          message: 'This Seerr requester is already connected.',
        })
      }
    }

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
    settings.seerrUrl = seerrUrl
    settings.seerrRequester = seerrRequester
    settings.seerrAuthHeader = seerrAuthHeader
    try {
      await settings.save()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      const code =
        typeof error === 'object' && error !== null && 'code' in error ? error.code : null
      if (
        seerrRequester &&
        (code === '23505' ||
          code === 'SQLITE_CONSTRAINT_UNIQUE' ||
          code === 'SQLITE_CONSTRAINT' ||
          code === 'ER_DUP_ENTRY') &&
        /seerr_requester/i.test(message)
      ) {
        return response.unprocessableEntity({
          errors: [
            { field: 'seerrRequester', message: 'This Seerr requester is already connected.' },
          ],
        })
      }
      throw error
    }

    return serialize(UserSettingsTransformer.transform(settings))
  }
}
