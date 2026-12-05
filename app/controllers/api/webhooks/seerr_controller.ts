import User from '#models/user'
import UserSettings from '#models/user_settings'
import { catalog } from '#services/catalog_provider'
import { seerrWebhookValidator } from '#validators/seerr_webhook'
import type { HttpContext } from '@adonisjs/core/http'
import encryption from '@adonisjs/core/services/encryption'
import { DateTime } from 'luxon'
import { timingSafeEqual } from 'node:crypto'

export default class SeerrController {
  async handle({ request, response }: HttpContext) {
    const authHeader = request.header('authorization')
    if (!authHeader) {
      return response.unauthorized({ error: 'Invalid webhook authorization header.' })
    }

    if (request.input('notification_type') !== 'MEDIA_AUTO_APPROVED') {
      return response.noContent()
    }

    const payload = await request.validateUsing(seerrWebhookValidator)

    const requesterNames = [
      payload.request.requestedBy_username,
      payload.request.requestedBy_email,
    ].flatMap((value) => {
      const normalized = value?.trim().toLowerCase()
      return normalized ? [normalized] : []
    })
    const requesterSettings = await UserSettings.query().whereIn('seerrRequester', requesterNames)
    const authorizedSettings = requesterSettings.filter(({ seerrAuthHeader }) => {
      const secret = seerrAuthHeader && encryption.decrypt<string>(seerrAuthHeader)
      return secret ? this.hasValidAuthHeader(authHeader, secret) : false
    })

    if (authorizedSettings.length === 0) {
      return response.unauthorized({ error: 'Invalid webhook authorization header.' })
    }

    if (authorizedSettings.length > 1) {
      return response.conflict({ error: 'Ambiguous requester.' })
    }

    const user = await User.find(authorizedSettings[0].userId)
    if (!user) return response.forbidden({ error: 'Unknown requester.' })

    const type = payload.media.media_type === 'tv' ? 'serie' : 'movie'
    const relation = type === 'movie' ? user.related('movies') : user.related('series')
    const existingEntry = await relation
      .query()
      .where('provider', 'tmdb')
      .where('providerId', payload.media.tmdbId)
      .first()

    if (existingEntry) {
      return response.noContent()
    }

    const item = await catalog.find(type, payload.media.tmdbId)

    if (!item) {
      return response.notFound({ error: 'Catalog title could not be found.' })
    }

    let entry
    try {
      entry = await relation.create({
        provider: item.provider,
        providerId: item.id,
        name: item.name,
        bannerPath: item.bannerPath,
        posterPath: item.posterPath,
        releasedAt: item.releasedAt ? DateTime.fromISO(item.releasedAt) : null,
        summary: item.summary,
      })
    } catch (error) {
      if (!this.isUniqueConstraintError(error)) throw error

      // Another delivery may have inserted the same library entry after our read.
      const concurrentEntry = await relation
        .query()
        .where('provider', 'tmdb')
        .where('providerId', payload.media.tmdbId)
        .first()
      if (concurrentEntry) return response.noContent()
      throw error
    }

    return response.created(entry)
  }

  private hasValidAuthHeader(header: string, secret: string) {
    const actual = Buffer.from(header)
    const expected = Buffer.from(secret)
    return actual.length === expected.length && timingSafeEqual(actual, expected)
  }

  private isUniqueConstraintError(error: unknown) {
    if (typeof error !== 'object' || error === null || !('code' in error)) return false
    return error.code === 'SQLITE_CONSTRAINT' && String(error).includes('UNIQUE constraint failed')
  }
}
