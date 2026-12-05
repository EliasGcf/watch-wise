import User from '#models/user'
import UserSettings from '#models/user_settings'
import encryption from '@adonisjs/core/services/encryption'
import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'

test.group('User settings', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('authenticated users get default provider-action settings', async ({ assert, client }) => {
    const user = await User.create({
      fullName: 'Default Settings',
      email: 'default-settings@example.com',
      password: 'secret123',
    })

    const response = await client.get('/api/user/settings').loginAs(user)

    response.assertOk()
    response.assertBodyContains({
      data: {
        deleteSonarrEpisodeFiles: false,
        deleteRadarrMovieFiles: false,
        activeProviderActions: {
          deleteSonarrEpisodeFiles: false,
          deleteRadarrMovieFiles: false,
        },
        providerAvailability: {
          sonarr: false,
          radarr: false,
        },
      },
    })
    assert.lengthOf(await UserSettings.query().where('userId', user.id), 1)
  })

  test('authenticated users can persist available provider-action settings', async ({
    assert,
    client,
  }) => {
    const user = await User.create({
      fullName: 'Persist Settings',
      email: 'persist-settings@example.com',
      password: 'secret123',
    })

    const response = await client
      .patch('/api/user/settings')
      .json({
        deleteSonarrEpisodeFiles: true,
        sonarrUrl: 'http://sonarr:8989',
        sonarrApiKey: 'sonarr-secret',
      })
      .loginAs(user)
      .withCsrfToken()

    response.assertOk()
    response.assertBodyContains({
      data: {
        deleteSonarrEpisodeFiles: true,
        deleteRadarrMovieFiles: false,
        activeProviderActions: {
          deleteSonarrEpisodeFiles: true,
          deleteRadarrMovieFiles: false,
        },
        providerAvailability: {
          sonarr: true,
          radarr: false,
        },
      },
    })

    const settings = await user.getSettings()
    assert.isTrue(Boolean(settings.deleteSonarrEpisodeFiles))
    assert.isFalse(Boolean(settings.deleteRadarrMovieFiles))
    assert.equal(settings.sonarrUrl, 'http://sonarr:8989')
    assert.equal(encryption.decrypt(settings.sonarrApiKey!), 'sonarr-secret')
    assert.notProperty(response.body().data, 'sonarrApiKey')
  })

  test('disconnecting Sonarr removes its saved credentials', async ({ assert, client }) => {
    const user = await User.create({
      fullName: 'Disconnected Settings',
      email: 'disconnected-settings@example.com',
      password: 'secret123',
    })

    await client
      .patch('/api/user/settings')
      .json({ sonarrUrl: 'https://sonarr.example.com', sonarrApiKey: 'sonarr-secret' })
      .loginAs(user)
      .withCsrfToken()

    const response = await client
      .patch('/api/user/settings')
      .json({ disconnectSonarr: true })
      .loginAs(user)
      .withCsrfToken()

    response.assertOk()
    response.assertBodyContains({
      data: {
        sonarrConfigured: false,
        providerAvailability: { sonarr: false },
      },
    })

    const settings = await user.getSettings()
    assert.isNull(settings.sonarrUrl)
    assert.isNull(settings.sonarrApiKey)
  })

  test('users can save a Seerr URL without a requester and normalize requester identity', async ({
    assert,
    client,
  }) => {
    const user = await User.create({
      fullName: 'Seerr Settings',
      email: 'seerr-settings@example.com',
      password: 'secret123',
    })

    const response = await client
      .patch('/api/user/settings')
      .json({ seerrUrl: 'https://seerr.example.com' })
      .loginAs(user)
      .withCsrfToken()

    response.assertOk()
    response.assertBodyContains({
      data: { seerrUrl: 'https://seerr.example.com', seerrRequester: null },
    })
    const urlSettings = await user.getSettings()
    assert.equal(urlSettings.seerrUrl, 'https://seerr.example.com')

    const requesterResponse = await client
      .patch('/api/user/settings')
      .json({ seerrRequester: '  Example.User@Example.COM  ' })
      .loginAs(user)
      .withCsrfToken()

    requesterResponse.assertOk()
    requesterResponse.assertBodyContains({ data: { seerrRequester: 'example.user@example.com' } })
    const requesterSettings = await user.getSettings()
    assert.equal(requesterSettings.seerrRequester, 'example.user@example.com')

    const clearedUrl = await client
      .patch('/api/user/settings')
      .json({ seerrUrl: null })
      .loginAs(user)
      .withCsrfToken()
    clearedUrl.assertOk()
    clearedUrl.assertBodyContains({
      data: { seerrUrl: null, seerrRequester: 'example.user@example.com' },
    })
    const settings = await user.getSettings()
    assert.isNull(settings.seerrUrl)
    assert.equal(settings.seerrRequester, 'example.user@example.com')
  })

  test('Seerr requester identities are unique after normalization and may be cleared with null', async ({
    assert,
    client,
  }) => {
    const firstUser = await User.create({
      fullName: 'First Seerr User',
      email: 'first-seerr@example.com',
      password: 'secret123',
    })
    const secondUser = await User.create({
      fullName: 'Second Seerr User',
      email: 'second-seerr@example.com',
      password: 'secret123',
    })

    await client
      .patch('/api/user/settings')
      .json({ seerrRequester: 'RequestedUser' })
      .loginAs(firstUser)
      .withCsrfToken()

    const duplicate = await client
      .patch('/api/user/settings')
      .json({ seerrRequester: ' requesteduser ' })
      .loginAs(secondUser)
      .withCsrfToken()

    duplicate.assertUnprocessableEntity()
    assert.deepInclude(duplicate.body().errors, {
      field: 'seerrRequester',
      message: 'This Seerr requester is already connected.',
    })

    const cleared = await client
      .patch('/api/user/settings')
      .json({ seerrRequester: null })
      .loginAs(firstUser)
      .withCsrfToken()

    cleared.assertOk()
    const clearedSettings = await firstUser.getSettings()
    assert.isNull(clearedSettings.seerrRequester)
  })

  test('saves the Seerr connection from the settings page', async ({
    assert,
    browserContext,
    visit,
  }) => {
    const user = await User.create({
      fullName: 'Seerr Browser',
      email: 'seerr-browser@example.com',
      password: 'secret123',
    })
    await browserContext.loginAs(user)

    const page = await visit('/app/settings')
    const url = page.getByLabel('Seerr URL', { exact: true })
    const form = page.locator('form').filter({ has: url })
    const webhookUrl = form.getByLabel('Webhook URL')
    assert.isTrue(await webhookUrl.isDisabled())
    assert.equal(await webhookUrl.inputValue(), new URL('/api/webhooks/seerr', page.url()).href)
    await url.fill('https://seerr.example.com')
    await form.getByLabel('Seerr username or email').fill('my-seerr-user')
    await form.getByLabel('Authorization header').fill('test-secret')
    await form.getByRole('button', { name: 'Save connection' }).click()
    await page.assertExists(form.getByRole('button', { name: 'Disconnect' }))
    await page.assertExists(form.getByPlaceholder('Configured', { exact: true }))

    const catalog = await visit('/app/catalog/search')
    await catalog.assertExists(catalog.locator('a[href="https://seerr.example.com/tv/series-1"]'))
  })

  test('stores the Seerr secret encrypted, preserves it on edits, and clears it on disconnect', async ({
    assert,
    client,
  }) => {
    const user = await User.create({
      fullName: 'Disconnect Seerr',
      email: 'disconnect-seerr@example.com',
      password: 'secret123',
    })

    const saved = await client
      .patch('/api/user/settings')
      .json({
        seerrUrl: 'https://seerr.example.com',
        seerrRequester: 'watcher',
        seerrAuthHeader: 'webhook-secret',
      })
      .loginAs(user)
      .withCsrfToken()

    saved.assertOk()
    saved.assertBodyContains({ data: { seerrHasSecret: true } })
    assert.notProperty(saved.body().data, 'seerrAuthHeader')
    const savedSettings = await user.getSettings()
    assert.notEqual(savedSettings.seerrAuthHeader, 'webhook-secret')
    assert.equal(encryption.decrypt(savedSettings.seerrAuthHeader!), 'webhook-secret')

    const edited = await client
      .patch('/api/user/settings')
      .json({ seerrUrl: 'https://seerr.updated.example.com' })
      .loginAs(user)
      .withCsrfToken()
    edited.assertOk()
    edited.assertBodyContains({ data: { seerrHasSecret: true } })

    const shown = await client.get('/api/user/settings').loginAs(user)
    shown.assertOk()
    shown.assertBodyContains({ data: { seerrHasSecret: true } })
    assert.notProperty(shown.body().data, 'seerrAuthHeader')

    const response = await client
      .patch('/api/user/settings')
      .json({ disconnectSeerr: true })
      .loginAs(user)
      .withCsrfToken()

    response.assertOk()
    response.assertBodyContains({
      data: { seerrUrl: null, seerrRequester: null, seerrHasSecret: false },
    })
    const settings = await user.getSettings()
    assert.isNull(settings.seerrUrl)
    assert.isNull(settings.seerrRequester)
    assert.isNull(settings.seerrAuthHeader)
  })

  test('settings updates reject enabling unavailable provider actions', async ({
    assert,
    client,
  }) => {
    const user = await User.create({
      fullName: 'Blocked Settings',
      email: 'blocked-settings@example.com',
      password: 'secret123',
    })

    const response = await client
      .patch('/api/user/settings')
      .json({ deleteSonarrEpisodeFiles: true, deleteRadarrMovieFiles: true })
      .loginAs(user)
      .withCsrfToken()

    response.assertUnprocessableEntity()
    assert.deepInclude(response.body().errors, {
      field: 'deleteSonarrEpisodeFiles',
      message: 'Sonarr is not available.',
    })
    assert.deepInclude(response.body().errors, {
      field: 'deleteRadarrMovieFiles',
      message: 'Radarr is not available.',
    })

    const settings = await user.getSettings()
    assert.isFalse(Boolean(settings.deleteSonarrEpisodeFiles))
    assert.isFalse(Boolean(settings.deleteRadarrMovieFiles))
  })

  test('unavailable provider actions keep saved values but are inactive', async ({
    assert,
    client,
  }) => {
    const user = await User.create({
      fullName: 'Inactive Settings',
      email: 'inactive-settings@example.com',
      password: 'secret123',
    })
    await UserSettings.create({
      userId: user.id,
      deleteSonarrEpisodeFiles: true,
      deleteRadarrMovieFiles: true,
    })

    const response = await client.get('/api/user/settings').loginAs(user)

    response.assertOk()
    response.assertBodyContains({
      data: {
        deleteSonarrEpisodeFiles: true,
        deleteRadarrMovieFiles: true,
        activeProviderActions: {
          deleteSonarrEpisodeFiles: false,
          deleteRadarrMovieFiles: false,
        },
        providerAvailability: {
          sonarr: false,
          radarr: false,
        },
      },
    })

    const settings = await user.getSettings()
    assert.isTrue(Boolean(settings.deleteSonarrEpisodeFiles))
    assert.isTrue(Boolean(settings.deleteRadarrMovieFiles))
  })

  test('authenticated users can visit settings with available integrations', async ({ client }) => {
    const user = await User.create({
      fullName: 'Available Integrations',
      email: 'available-integrations@example.com',
      password: 'secret123',
    })

    await client
      .patch('/api/user/settings')
      .json({
        sonarrUrl: 'https://sonarr.example.com',
        sonarrApiKey: 'sonarr-secret',
        radarrUrl: 'https://radarr.example.com',
        radarrApiKey: 'radarr-secret',
      })
      .loginAs(user)
      .withCsrfToken()

    const response = await client.get('/app/settings').withInertia().loginAs(user)

    response.assertOk()
    response.assertInertiaComponent('settings')
    response.assertInertiaPropsContains({
      settings: {
        deleteSonarrEpisodeFiles: false,
        deleteRadarrMovieFiles: false,
      },
      providerAvailability: {
        sonarr: true,
        radarr: true,
      },
    })
  })

  test('settings page explains unavailable integrations', async ({ client }) => {
    const user = await User.create({
      fullName: 'Unavailable Integrations',
      email: 'unavailable-integrations@example.com',
      password: 'secret123',
    })
    await UserSettings.create({
      userId: user.id,
      deleteSonarrEpisodeFiles: true,
      deleteRadarrMovieFiles: true,
    })

    const response = await client.get('/app/settings').withInertia().loginAs(user)

    response.assertOk()
    response.assertInertiaComponent('settings')
    response.assertInertiaPropsContains({
      settings: {
        deleteSonarrEpisodeFiles: true,
        deleteRadarrMovieFiles: true,
      },
      providerAvailability: {
        sonarr: false,
        radarr: false,
      },
    })
  })
})
