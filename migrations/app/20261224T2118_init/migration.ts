#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/220bd86525a0c18c560430f0b8efb76ad450bb1cfbd3ee96ed01bca544b90617/contract';
import endContract from '../../snapshots/220bd86525a0c18c560430f0b8efb76ad450bb1cfbd3ee96ed01bca544b90617/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'OutcomeType',
        members: ['WIN', 'LOSS'],
      }),
      this.createTable({
        schema: 'public',
        table: 'players',
        columns: [
          col('created_at', 'timestamp(6)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 6 } },
          }),
          col('date_of_birth', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('email', 'character varying', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1' },
          }),
          col('guid', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('last_game', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('last_game_saved_on', 'timestamp(6)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 6 } },
          }),
          col('last_login_at', 'timestamp(6)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 6 } },
          }),
          col('name', 'character varying(128)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 128 } },
          }),
          col('profile_pic_r2_key', 'character varying', {
            codecRef: { codecId: 'sql/varchar@1' },
          }),
          col('settings', 'json', { codecRef: { codecId: 'pg/json@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'player_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'players_sso_providers',
        columns: [
          col('external_id', 'character varying', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('player_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('sso_provider', 'character varying', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1' },
          }),
        ],
        constraints: [primaryKey(['id'], { name: 'players_sso_provider_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'scores',
        columns: [
          col('created_at', 'timestamp(6)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 6 } },
          }),
          col('duration', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('level', 'int2', { notNull: true, codecRef: { codecId: 'pg/int2@1' } }),
          col('outcome', '"OutcomeType"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'OutcomeType' } },
          }),
          col('player_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('points', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('resets_used', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'score_pk' })],
      }),
      this.createIndex({
        schema: 'public',
        table: 'players',
        index: 'player_unique',
        columns: ['email'],
        extras: { unique: true },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'players_sso_providers',
        foreignKey: {
          name: 'players_sso_providers_fk',
          columns: ['player_id'],
          references: { schema: 'public', table: 'players', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'scores',
        foreignKey: {
          name: 'score_player_fk',
          columns: ['player_id'],
          references: { schema: 'public', table: 'players', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
