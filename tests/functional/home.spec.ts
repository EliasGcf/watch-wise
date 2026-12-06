import User from '#models/user'
import Movie from '#models/movie'
import Serie from '#models/serie'
import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'
import { DateTime } from 'luxon'

test.group('Home', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('authenticated users see an empty library and can open the catalog from /app', async ({
    browserContext,
    visit,
  }) => {
    const user = await User.create({
      fullName: 'Empty Viewer',
      email: 'empty-home@example.com',
      password: 'secret123',
    })

    await browserContext.loginAs(user)

    const page = await visit('/app')
    await page.assertExists(page.getByLabel('Search your library'))
    await page.assertExists(page.getByRole('banner').getByText('00m', { exact: true }))
    await page.assertTextContains('body', 'No movies in your library yet.')
    await page.assertTextContains('body', 'No series in your library yet.')
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Catalog' })
      .click()
    await page.assertPath('/app/catalog/search')
  })

  test('authenticated users with library entries see a populated home summary on /app', async ({
    browserContext,
    client,
    visit,
  }) => {
    const user = await User.create({
      fullName: 'Library Viewer',
      email: 'populated-home@example.com',
      password: 'secret123',
    })
    const movie = await Movie.create({
      userId: user.id,
      provider: 'tmdb',
      providerId: 'movie-1',
      name: 'Heat',
      bannerPath: '/movie-1.jpg',
      posterPath: '/movie-1-poster.jpg',
      releasedAt: DateTime.fromISO('1995-12-15'),
      summary: 'A professional thief and a relentless detective collide.',
    })
    await Serie.create({
      userId: user.id,
      provider: 'tmdb',
      providerId: 'series-1',
      name: 'Heat Vision and Jack',
      bannerPath: '/series-1.jpg',
      posterPath: '/series-1-poster.jpg',
      releasedAt: DateTime.fromISO('1999-01-01'),
      summary: 'A pilot about a super-intelligent astronaut.',
    })
    await client.post(`/api/library/movies/${movie.id}/watch`).loginAs(user).withCsrfToken()

    await browserContext.loginAs(user)

    const page = await visit('/app')
    await page.assertExists(page.getByLabel('Search your library'))
    await page.assertExists(page.getByRole('banner').getByText('02h 50m', { exact: true }))
    await page.assertExists(
      page.getByRole('button', { name: 'Remove Heat from library', exact: true })
    )
    await page.assertExists(page.getByRole('link', { name: 'Heat Vision and Jack', exact: true }))
  })
})
