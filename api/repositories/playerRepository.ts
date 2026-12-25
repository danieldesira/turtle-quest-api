import { Prisma } from "@prisma/client";
import {
  DbClient,
  UpdateLastGamePayload,
  UpdatePlayerPayload,
} from "../types.js";

export const updatePlayerEntry = async (
  dbClient: DbClient,
  playerId: number,
  { name, dateOfBirth, settings }: UpdatePlayerPayload,
) =>
  await dbClient.players.update({
    where: { id: playerId },
    data: {
      name,
      date_of_birth: dateOfBirth ? new Date(dateOfBirth) : null,
      settings,
    },
  });

export const fetchProfilePicKey = async (
  dbClient: DbClient,
  playerId: number,
) =>
  await dbClient.players.findFirst({
    where: { id: playerId },
    select: { profile_pic_r2_key: true },
  });

export const nullifyLastGame = async (dbClient: DbClient, playerId: number) =>
  await dbClient.players.update({
    where: { id: playerId },
    data: {
      last_game: Prisma.NullableJsonNullValueInput.DbNull,
      last_game_saved_on: null,
    },
  });

export const fetchLastGameTimestamp = async (
  dbClient: DbClient,
  playerId: number,
) =>
  await dbClient.players.findFirst({
    where: { id: playerId },
    select: { last_game_saved_on: true },
  });

export const updateLastGameEntry = async (
  dbClient: DbClient,
  playerId: number,
  { timestamp, lastGame }: UpdateLastGamePayload,
) =>
  await dbClient.players.update({
    where: { id: playerId },
    data: {
      last_game: lastGame,
      last_game_saved_on: new Date(timestamp),
    },
  });

export const updateProfilePicKey = async (
  dbClient: DbClient,
  playerId: number,
  profilePicKey: string,
) =>
  await dbClient.players.update({
    where: { id: playerId },
    data: { profile_pic_r2_key: profilePicKey },
  });

export const fetchPlayer = async (externalId: string, ssoService: string) => {
  const { db } = await import("../../src/prisma/db.js");
  const res = await db.orm.public.players_sso_providers
    .where({
      external_id: externalId,
      sso_provider: ssoService,
    })
    .include("players")
    .first();
  return res?.players;
};

type NewPlayerOptions = {
  externalId: string;
  ssoProvider: "google" | "microsoft" | "facebook";
  email: string;
  name: string;
};

export const createNewPlayer = async (
  { externalId, ssoProvider, email, name }: NewPlayerOptions,
) => {
  const { db } = await import("../../src/prisma/db.js");
  const player = await db.orm.public.players.create({
    email,
    name,
    last_login_at: new Date(),
    created_at: new Date(),
    date_of_birth: null,
    settings: { controlPosition: "Right", audioVolume: 0.5 },
  });
  await db.orm.public.players_sso_providers.create({
    player_id: player.id,
    external_id: externalId,
    sso_provider: ssoProvider,
  });
  return player;
};

export const updateLastLogin = async (playerId: number) => {
  const { db } = await import("../../src/prisma/db.js");
  await db.orm.public.players.where({ id: playerId }).updateFirst({
    last_login_at: new Date(),
  });
};
