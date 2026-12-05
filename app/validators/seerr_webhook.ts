import vine from '@vinejs/vine'

export const seerrWebhookValidator = vine.create({
  notification_type: vine.string(),
  request: vine.object({
    requestedBy_username: vine.string().nullable().optional(),
    requestedBy_email: vine.string().nullable().optional(),
  }),
  media: vine.object({
    media_type: vine.enum(['movie', 'tv']),
    tmdbId: vine.string().trim().minLength(1),
  }),
})
