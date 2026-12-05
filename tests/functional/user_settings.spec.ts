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
        sonarrUrl: 'https://sonarr.example.com',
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
    assert.equal(settings.sonarrUrl, 'https://sonarr.example.com')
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
