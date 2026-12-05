import { useMutation } from '@tanstack/react-query'
import { type Data } from '@generated/data'
import { LoaderCircle, SaveIcon, Trash2 } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { api } from '~/client'
import { type InertiaProps } from '~/types'

type Props = InertiaProps<{
  settings: Data.UserSettings
  providerAvailability: {
    sonarr: boolean
    radarr: boolean
  }
  oidc: Data.OidcSettings
}>

type PendingIntegration = 'sonarr' | 'radarr' | null

export default function Settings({ user, settings, providerAvailability, oidc }: Props) {
  const [sonarrChecked, setSonarrChecked] = useState(settings.deleteSonarrEpisodeFiles)
  const [radarrChecked, setRadarrChecked] = useState(settings.deleteRadarrMovieFiles)
  const [pendingIntegration, setPendingIntegration] = useState<PendingIntegration>(null)
  const [username, setUsername] = useState(user?.username ?? '')
  const [sonarrUrl, setSonarrUrl] = useState(settings.sonarrUrl ?? '')
  const [sonarrApiKey, setSonarrApiKey] = useState('')
  const [radarrUrl, setRadarrUrl] = useState(settings.radarrUrl ?? '')
  const [radarrApiKey, setRadarrApiKey] = useState('')
  const [sonarrConnected, setSonarrConnected] = useState(settings.sonarrConfigured)
  const [radarrConnected, setRadarrConnected] = useState(settings.radarrConfigured)
  const seerrWebhookUrl = new URL('/api/webhooks/seerr', window.location.origin).href
  const [seerrUrl, setSeerrUrl] = useState(settings.seerrUrl ?? '')
  const [seerrRequester, setSeerrRequester] = useState(settings.seerrRequester ?? '')
  const [seerrAuthHeader, setSeerrAuthHeader] = useState('')
  const [seerrHasSecret, setSeerrHasSecret] = useState(settings.seerrHasSecret)
  const [seerrSaved, setSeerrSaved] = useState(
    Boolean(settings.seerrUrl || settings.seerrRequester || settings.seerrHasSecret)
  )
  const [oidcForm, setOidcForm] = useState({
    enabled: oidc.enabled,
    issuerUrl: oidc.issuerUrl ?? '',
    clientId: oidc.clientId ?? '',
    clientSecret: '',
  })

  const updateSettings = useMutation(
    api.api.user.settings.update.mutationOptions({
      onSuccess: () => toast.success('Settings saved.'),
      onError: () => toast.error('Settings could not be saved.'),
    })
  )

  const updateUsername = useMutation(
    api.api.user.update.mutationOptions({
      onSuccess: () => toast.success('Username saved.'),
      onError: () => toast.error('Username could not be saved.'),
    })
  )
  const clearTmdbCache = useMutation(
    api.api.cache.tmdb.clear.mutationOptions({
      onSuccess: () => toast.success('TMDB cache cleared.'),
      onError: () => toast.error('TMDB cache could not be cleared.'),
    })
  )

  const updateOidc = useMutation(
    api.api.settings.oidc.update.mutationOptions({
      onSuccess: () => {
        toast.success('Single sign-on settings saved.')
        setOidcForm((form) => ({ ...form, clientSecret: '' }))
      },
      onError: () => toast.error('Single sign-on settings could not be saved.'),
    })
  )

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">Settings</h1>
        <p className="max-w-2xl text-muted-foreground">
          Manage your account and connected services.
        </p>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="settings-profile">
        <div className="flex flex-col gap-1 border-b pb-3">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Profile</p>
          <h2 id="settings-profile" className="text-2xl font-semibold tracking-tight">
            Login details
          </h2>
        </div>

        <Field>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              updateUsername.mutate({ body: { username } })
            }}
          >
            <Input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              placeholder="Letters, numbers and underscores"
              className="flex-1 basis-40 md:w-72 md:flex-none"
            />
            <Button
              type="submit"
              disabled={updateUsername.isPending || (!!user?.username && !username)}
            >
              {updateUsername.isPending ? (
                <LoaderCircle className="size-4 animate-spin" aria-label="Saving" />
              ) : (
                <SaveIcon className="size-4" />
              )}
              Save
            </Button>
          </form>
          <FieldDescription>
            {user?.username
              ? 'Your username is used to log in. If you change it, you sign in with the new one.'
              : 'Set a username to log in with it instead of your email.'}
          </FieldDescription>
        </Field>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="settings-services">
        <div className="flex flex-col gap-1 border-b pb-3">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Services</p>
          <h2 id="settings-services" className="text-2xl font-semibold tracking-tight">
            Connected services
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <IntegrationCard
            name="Sonarr"
            available={providerAvailability.sonarr}
            description="Episode cleanup for watched entries."
            unavailableMessage="Sonarr is unavailable because no Sonarr provider is configured."
          >
            <form
              className="mb-4 flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                updateSettings.mutate(
                  { body: { sonarrUrl, sonarrApiKey } },
                  {
                    onSuccess: () => {
                      setSonarrConnected(true)
                      setSonarrApiKey('')
                    },
                  }
                )
              }}
            >
              <Input
                aria-label="Sonarr URL"
                placeholder="https://sonarr.example.com"
                value={sonarrUrl}
                onChange={(event) => setSonarrUrl(event.target.value)}
              />
              <Input
                aria-label="Sonarr API key"
                type="password"
                placeholder={sonarrConnected ? 'Saved API key (leave blank to keep)' : 'API key'}
                value={sonarrApiKey}
                onChange={(event) => setSonarrApiKey(event.target.value)}
              />
              <ProviderToggle
                id="delete-sonarr-episode-files"
                label="Delete watched episode files"
                description="After you mark an episode watched, remove its Sonarr-managed file."
                checked={sonarrChecked}
                disabled={updateSettings.isPending}
                pending={pendingIntegration === 'sonarr'}
                onChange={(checked) => {
                  setSonarrChecked(checked)
                  setPendingIntegration('sonarr')
                  updateSettings.mutate(
                    { body: { deleteSonarrEpisodeFiles: checked } },
                    {
                      onError: () => setSonarrChecked(!checked),
                      onSettled: () => setPendingIntegration(null),
                    }
                  )
                }}
              />
              <div className="mt-4 flex justify-end gap-2">
                {sonarrConnected && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      updateSettings.mutate(
                        { body: { disconnectSonarr: true } },
                        {
                          onSuccess: () => {
                            setSonarrConnected(false)
                            setSonarrUrl('')
                          },
                        }
                      )
                    }
                  >
                    Disconnect
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={updateSettings.isPending || (!sonarrApiKey && !sonarrConnected)}
                >
                  <SaveIcon className="size-4" /> Save connection
                </Button>
              </div>
            </form>
          </IntegrationCard>

          <IntegrationCard
            name="Radarr"
            available={providerAvailability.radarr}
            description="Movie cleanup for completed watches."
            unavailableMessage="Radarr is unavailable because no Radarr provider is configured."
          >
            <form
              className="mb-4 flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                updateSettings.mutate(
                  { body: { radarrUrl, radarrApiKey } },
                  {
                    onSuccess: () => {
                      setRadarrConnected(true)
                      setRadarrApiKey('')
                    },
                  }
                )
              }}
            >
              <Input
                aria-label="Radarr URL"
                placeholder="https://radarr.example.com"
                value={radarrUrl}
                onChange={(event) => setRadarrUrl(event.target.value)}
              />
              <Input
                aria-label="Radarr API key"
                type="password"
                placeholder={radarrConnected ? 'Saved API key (leave blank to keep)' : 'API key'}
                value={radarrApiKey}
                onChange={(event) => setRadarrApiKey(event.target.value)}
              />
              <ProviderToggle
                id="delete-radarr-movie-files"
                label="Delete watched movie files"
                description="After you mark a movie watched, remove its Radarr-managed file."
                checked={radarrChecked}
                disabled={updateSettings.isPending}
                pending={pendingIntegration === 'radarr'}
                onChange={(checked) => {
                  setRadarrChecked(checked)
                  setPendingIntegration('radarr')
                  updateSettings.mutate(
                    { body: { deleteRadarrMovieFiles: checked } },
                    {
                      onError: () => setRadarrChecked(!checked),
                      onSettled: () => setPendingIntegration(null),
                    }
                  )
                }}
              />
              <div className="mt-4 flex justify-end gap-2">
                {radarrConnected && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      updateSettings.mutate(
                        { body: { disconnectRadarr: true } },
                        {
                          onSuccess: () => {
                            setRadarrConnected(false)
                            setRadarrUrl('')
                          },
                        }
                      )
                    }
                  >
                    Disconnect
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={updateSettings.isPending || (!radarrApiKey && !radarrConnected)}
                >
                  <SaveIcon className="size-4" /> Save connection
                </Button>
              </div>
            </form>
          </IntegrationCard>
          <IntegrationCard
            name="Seerr"
            available={seerrSaved}
            description="Open titles in Seerr and import your automatically approved requests."
            unavailableMessage="Seerr is not configured for your user."
          >
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault()
                updateSettings.mutate(
                  {
                    body: {
                      seerrUrl: seerrUrl.trim() || null,
                      seerrRequester: seerrRequester.trim() || null,
                      seerrAuthHeader: seerrAuthHeader.trim() || undefined,
                    },
                  },
                  {
                    onSuccess: ({ data: saved }) => {
                      setSeerrUrl(saved.seerrUrl ?? '')
                      setSeerrRequester(saved.seerrRequester ?? '')
                      setSeerrAuthHeader('')
                      setSeerrHasSecret(saved.seerrHasSecret)
                      setSeerrSaved(
                        Boolean(saved.seerrUrl || saved.seerrRequester || saved.seerrHasSecret)
                      )
                    },
                  }
                )
              }}
            >
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="seerr-url">Seerr URL</FieldLabel>
                  <Input
                    id="seerr-url"
                    type="url"
                    value={seerrUrl}
                    placeholder="https://seerr.example.com"
                    onChange={(event) => setSeerrUrl(event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="seerr-requester">Seerr username or email</FieldLabel>
                  <Input
                    id="seerr-requester"
                    value={seerrRequester}
                    aria-describedby="seerr-requester-description"
                    onChange={(event) => setSeerrRequester(event.target.value)}
                  />
                  <FieldDescription id="seerr-requester-description">
                    Use the username or email that appears on your Seerr requests.
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="seerr-auth-header">Authorization header</FieldLabel>
                  <Input
                    id="seerr-auth-header"
                    type="password"
                    autoComplete="new-password"
                    value={seerrAuthHeader}
                    placeholder={seerrHasSecret ? 'Configured' : undefined}
                    aria-describedby="seerr-auth-header-description"
                    onChange={(event) => setSeerrAuthHeader(event.target.value)}
                  />
                  <FieldDescription id="seerr-auth-header-description">
                    Enter the value sent by your Seerr webhook. Leave it blank to keep the saved
                    value.
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="seerr-webhook-url">Webhook URL</FieldLabel>
                  <Input disabled id="seerr-webhook-url" value={seerrWebhookUrl} readOnly />
                </Field>
              </FieldGroup>
              <div className="flex flex-wrap gap-2">
                {seerrSaved && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={updateSettings.isPending}
                    onClick={() =>
                      updateSettings.mutate(
                        { body: { disconnectSeerr: true } },
                        {
                          onSuccess: () => {
                            setSeerrUrl('')
                            setSeerrRequester('')
                            setSeerrAuthHeader('')
                            setSeerrHasSecret(false)
                            setSeerrSaved(false)
                          },
                        }
                      )
                    }
                  >
                    Disconnect
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={
                    updateSettings.isPending ||
                    !(
                      seerrSaved ||
                      seerrUrl.trim() ||
                      seerrRequester.trim() ||
                      seerrAuthHeader.trim()
                    )
                  }
                >
                  <SaveIcon data-icon="inline-start" /> Save connection
                </Button>
              </div>
            </form>
          </IntegrationCard>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="settings-oidc">
        <div className="flex flex-col gap-1 border-b pb-3">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Security</p>
          <h2 id="settings-oidc" className="text-2xl font-semibold tracking-tight">
            Single sign-on
          </h2>
        </div>

        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            updateOidc.mutate({
              body: {
                enabled: oidcForm.enabled,
                issuerUrl: oidcForm.issuerUrl.trim() || null,
                clientId: oidcForm.clientId.trim() || null,
                clientSecret: oidcForm.clientSecret.trim() || null,
              },
            })
          }}
        >
          <Field orientation="horizontal" className="items-start gap-3">
            <div className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
              <Checkbox
                id="oidc-enabled"
                checked={oidcForm.enabled}
                onCheckedChange={(checked) =>
                  setOidcForm((form) => ({ ...form, enabled: Boolean(checked) }))
                }
              />
            </div>
            <FieldContent>
              <FieldLabel htmlFor="oidc-enabled">Show single sign-on on the login page</FieldLabel>
              <FieldDescription>
                Requires an issuer URL, a client ID and a client secret.
              </FieldDescription>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="oidc-issuer-url">Issuer URL</FieldLabel>
            <Input
              id="oidc-issuer-url"
              name="issuerUrl"
              type="url"
              placeholder="https://id.example.com"
              value={oidcForm.issuerUrl}
              onChange={(event) =>
                setOidcForm((form) => ({ ...form, issuerUrl: event.target.value }))
              }
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="oidc-client-id">Client ID</FieldLabel>
            <Input
              id="oidc-client-id"
              name="clientId"
              type="text"
              value={oidcForm.clientId}
              onChange={(event) =>
                setOidcForm((form) => ({ ...form, clientId: event.target.value }))
              }
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="oidc-client-secret">Client secret</FieldLabel>
            <Input
              id="oidc-client-secret"
              name="clientSecret"
              type="password"
              autoComplete="off"
              placeholder={
                oidc.hasSecret ? 'Leave empty to keep the current secret' : 'Client secret'
              }
              value={oidcForm.clientSecret}
              onChange={(event) =>
                setOidcForm((form) => ({ ...form, clientSecret: event.target.value }))
              }
            />
            <FieldDescription>
              The secret is stored encrypted and never shown again.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="oidc-callback-url">Callback URL</FieldLabel>
            <Input id="oidc-callback-url" type="text" readOnly value={oidc.callbackUrl} />
            <FieldDescription>Register this exact URL in the identity provider.</FieldDescription>
          </Field>

          <div>
            <Button type="submit" disabled={updateOidc.isPending}>
              {updateOidc.isPending ? (
                <LoaderCircle className="size-4 animate-spin" aria-label="Saving" />
              ) : (
                <SaveIcon className="size-4" />
              )}
              Save
            </Button>
          </div>
        </form>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="settings-cache">
        <div className="flex flex-col gap-1 border-b pb-3">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Cache</p>
          <h2 id="settings-cache" className="text-2xl font-semibold tracking-tight">
            TMDB
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm text-muted-foreground">
            Clear the cache to pick up TMDB metadata changes right away.
          </p>
          <Button
            variant="destructive"
            disabled={clearTmdbCache.isPending}
            onClick={() => clearTmdbCache.mutate({})}
          >
            {clearTmdbCache.isPending ? (
              <LoaderCircle className="size-4 animate-spin" aria-label="Clearing" />
            ) : (
              <Trash2 className="size-4" />
            )}
            Clear cache
          </Button>
        </div>
      </section>
    </div>
  )
}

function IntegrationCard({
  name,
  available,
  description,
  unavailableMessage,
  children,
}: {
  name: string
  available: boolean
  description: string
  unavailableMessage: string
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>{name}</CardTitle>
          <Badge variant={available ? 'secondary' : 'outline'}>
            {available ? 'Available' : 'Unavailable'}
          </Badge>
        </div>
        <CardDescription>{available ? description : unavailableMessage}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function ProviderToggle({
  id,
  label,
  description,
  checked,
  disabled,
  pending,
  onChange,
}: {
  id: string
  label: string
  description: string
  checked: boolean
  disabled: boolean
  pending: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <Field orientation="horizontal" className="items-start gap-3">
      <div className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
        {pending ? (
          <LoaderCircle className="size-4 animate-spin text-muted-foreground" aria-label="Saving" />
        ) : (
          <Checkbox id={id} checked={checked} disabled={disabled} onCheckedChange={onChange} />
        )}
      </div>
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <FieldDescription>{description}</FieldDescription>
      </FieldContent>
    </Field>
  )
}
