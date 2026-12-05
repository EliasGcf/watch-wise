import Movie from '#models/movie'
import Serie from '#models/serie'
import User from '#models/user'
import encryption from '@adonisjs/core/services/encryption'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiClient } from '@japa/api-client'
import { test } from '@japa/runner'

type SeerrPayload = {
  notification_type: string
  media: { media_type: 'movie' | 'tv'; tmdbId: string }
  request: { requestedBy_username: string; requestedBy_email: string | null }
}

const requesterUsername = 'john-doe'
const requesterEmail = 'john-doe@example.com'
const webhookHeader = 'webhook-secret'

test.group('Seerr webhook', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('adds a movie to the matching requester library', async ({ assert, client }) => {
    await makeSeerrUser()
    const payload = seerrPayload('movie', 'movie-1')
    payload.request.requestedBy_email = null
    const response = await send(client, payload)

    response.assertCreated()
    const movie = await Movie.query()
      .where('provider', 'tmdb')
      .where('providerId', 'movie-1')
      .first()
    assert.equal(movie?.name, 'Heat')
  })

  test('adds a serie when media_type is tv', async ({ assert, client }) => {
    await makeSeerrUser()
    const response = await send(client, seerrPayload('tv', 'series-1'))

    response.assertCreated()
    const serie = await Serie.query()
      .where('provider', 'tmdb')
      .where('providerId', 'series-1')
      .first()
    assert.equal(serie?.name, 'Heat Vision and Jack')
  })

  test('ignores notification types other than MEDIA_AUTO_APPROVED', async ({ assert, client }) => {
    await makeSeerrUser()
    const response = await send(client, seerrPayload('movie', 'movie-1', 'MEDIA_APPROVED'))

    response.assertNoContent()
    assert.lengthOf(await Movie.query(), 0)
  })

  test('rejects requests with an invalid authorization header', async ({ assert, client }) => {
    await makeSeerrUser()
    const response = await client
      .post('/api/webhooks/seerr')
      .header('Authorization', 'wrong-secret')
      .json(seerrPayload('movie', 'movie-1'))

    response.assertUnauthorized()
    assert.lengthOf(await Movie.query(), 0)
  })

  test('rejects an unknown requestedBy username and email', async ({ assert, client }) => {
    await makeSeerrUser()
    const response = await send(
      client,
      seerrPayload('movie', 'movie-1', 'MEDIA_AUTO_APPROVED', 'somebody-else', 'other@x.com')
    )

    response.assertUnauthorized()
    assert.lengthOf(await Movie.query(), 0)
  })

  test('matches the normalized requestedBy email', async ({ assert, client }) => {
    await makeSeerrUser()
    const response = await send(
      client,
      seerrPayload(
        'movie',
        'movie-1',
        'MEDIA_AUTO_APPROVED',
        'someone-else',
        ` ${requesterUsername.toUpperCase()} `
      )
    )

    response.assertCreated()
    const movie = await Movie.query()
      .where('provider', 'tmdb')
      .where('providerId', 'movie-1')
      .first()
    assert.equal(movie?.name, 'Heat')
  })

  test('routes events sent to the same endpoint into separate libraries', async ({
    assert,
    client,
  }) => {
    const first = await makeSeerrUser()
    const second = await makeSeerrUser('second-user', 'second@example.com')

    const firstResponse = await send(client, seerrPayload('movie', 'movie-1'))
    const secondResponse = await send(
      client,
      seerrPayload('tv', 'series-1', 'MEDIA_AUTO_APPROVED', 'second-user', 'second@example.com')
    )

    firstResponse.assertCreated()
    secondResponse.assertCreated()
    const movie = await Movie.query().firstOrFail()
    const series = await Serie.query().firstOrFail()
    assert.equal(movie.userId, first.id)
    assert.equal(series.userId, second.id)
  })

  test('only authorizes a requester with the secret saved by that user', async ({
    assert,
    client,
  }) => {
    const first = await makeSeerrUser()
    const second = await makeSeerrUser(
      'other-user',
      'second@example.com',
      requesterEmail,
      'second-secret'
    )
    const payload = seerrPayload('movie', 'movie-1')
    const forged = await send(
      client,
      { ...payload, request: { ...payload.request, requestedBy_email: null } },
      'second-secret'
    )
    forged.assertUnauthorized()

    const firstResponse = await send(client, payload)
    const secondResponse = await send(client, payload, 'second-secret')

    firstResponse.assertCreated()
    secondResponse.assertCreated()
    const movies = await Movie.query()
    assert.sameMembers(
      movies.map((movie) => movie.userId),
      [first.id, second.id]
    )
  })

  test('rejects ambiguous requester matches', async ({ client }) => {
    await makeSeerrUser(requesterUsername, 'first@example.com')
    await makeSeerrUser('other-user', 'second@example.com', requesterEmail)
    const response = await send(client, seerrPayload('movie', 'movie-1'))

    response.assertStatus(409)
  })

  test('does not duplicate an existing library entry', async ({ assert, client }) => {
    await makeSeerrUser()
    const payload = seerrPayload('movie', 'movie-1')

    await send(client, payload)
    const response = await send(client, payload)

    response.assertNoContent()
    assert.lengthOf(await Movie.query(), 1)
  })

  test('does not duplicate simultaneous webhook deliveries', async ({ assert, client }) => {
    await makeSeerrUser()
    const payload = seerrPayload('movie', 'movie-1')
    const responses = await Promise.all([send(client, payload), send(client, payload)])

    assert.sameMembers(
      responses.map((response) => response.status()),
      [201, 204]
    )
    assert.lengthOf(await Movie.query(), 1)
  })

  test('returns 404 when the catalog cannot find the title', async ({ assert, client }) => {
    await makeSeerrUser()
    const response = await send(client, seerrPayload('movie', 'movie-unknown'))

    response.assertNotFound()
    assert.lengthOf(await Movie.query(), 0)
  })

  test('rejects a requester that is not connected', async ({ client }) => {
    const response = await send(client, seerrPayload('movie', 'movie-1'))

    response.assertUnauthorized()
  })
})

async function makeSeerrUser(
  username = requesterUsername,
  email = requesterEmail,
  requester = username,
  secret = webhookHeader
) {
  const user = await User.create({ username, email, password: 'secret123' })
  const settings = await user.getSettings()
  settings.seerrRequester = requester
  settings.seerrAuthHeader = encryption.encrypt(secret)
  await settings.save()
  return user
}

function send(client: ApiClient, payload: SeerrPayload, header = webhookHeader) {
  return client.post('/api/webhooks/seerr').header('Authorization', header).json(payload)
}

function seerrPayload(
  mediaType: 'movie' | 'tv',
  tmdbId: string,
  notificationType = 'MEDIA_AUTO_APPROVED',
  requestedByUsername = requesterUsername,
  requestedByEmail = requesterEmail
): SeerrPayload {
  return {
    notification_type: notificationType,
    media: { media_type: mediaType, tmdbId },
    request: { requestedBy_username: requestedByUsername, requestedBy_email: requestedByEmail },
  }
}
