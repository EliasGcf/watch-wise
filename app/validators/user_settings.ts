import vine from '@vinejs/vine'

export const updateUserSettingsValidator = vine.create({
  deleteSonarrEpisodeFiles: vine.boolean().optional(),
  deleteRadarrMovieFiles: vine.boolean().optional(),
  sonarrUrl: vine
    .string()
    .trim()
    .url({ require_protocol: true, require_tld: false, protocols: ['http', 'https'] })
    .optional(),
  sonarrApiKey: vine.string().trim().optional(),
  disconnectSonarr: vine.boolean().optional(),
  radarrUrl: vine
    .string()
    .trim()
    .url({ require_protocol: true, require_tld: false, protocols: ['http', 'https'] })
    .optional(),
  radarrApiKey: vine.string().trim().optional(),
  disconnectRadarr: vine.boolean().optional(),
  seerrUrl: vine
    .string()
    .trim()
    .url({ require_protocol: true, require_tld: false, protocols: ['http', 'https'] })
    .nullable()
    .optional(),
  seerrRequester: vine.string().trim().maxLength(255).nullable().optional(),
  seerrAuthHeader: vine.string().trim().minLength(1).maxLength(2048).optional(),
  disconnectSeerr: vine.boolean().optional(),
})
