import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'user_settings'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('sonarr_url').nullable()
      table.text('sonarr_api_key').nullable()
      table.string('radarr_url').nullable()
      table.text('radarr_api_key').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('sonarr_url')
      table.dropColumn('sonarr_api_key')
      table.dropColumn('radarr_url')
      table.dropColumn('radarr_api_key')
    })
  }
}
