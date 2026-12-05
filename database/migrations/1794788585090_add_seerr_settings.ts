import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'user_settings'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('seerr_url').nullable()
      table.text('seerr_auth_header').nullable()
      table.string('seerr_requester').nullable().unique('user_settings_seerr_requester_unique')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropUnique(['seerr_requester'], 'user_settings_seerr_requester_unique')
      table.dropColumn('seerr_requester')
      table.dropColumn('seerr_url')
      table.dropColumn('seerr_auth_header')
    })
  }
}
