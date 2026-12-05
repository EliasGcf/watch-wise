import vine from '@vinejs/vine'

export const updateUserSettingsValidator = vine.create({
  deleteSonarrEpisodeFiles: vine.boolean().optional(),
  deleteRadarrMovieFiles: vine.boolean().optional(),
  sonarrUrl: vine.string().trim().url().optional(),
  sonarrApiKey: vine.string().trim().optional(),
  disconnectSonarr: vine.boolean().optional(),
  radarrUrl: vine.string().trim().url().optional(),
  radarrApiKey: vine.string().trim().optional(),
  disconnectRadarr: vine.boolean().optional(),
})
