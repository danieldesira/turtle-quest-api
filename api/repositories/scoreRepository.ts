import { ScoresQueryOptions } from "../types.js";

export const fetchTop10Scores = async () => {
  const { db } = await import("../../src/prisma/db.js");
  return await db.orm.public.scores
    .limit(10)
    .orderBy((s) => s.points.desc())
    .include("players", (player) =>
      player.select("name", "guid", "profile_pic_r2_key"),
    )
    .select(
      "points",
      "level",
      "duration",
      "outcome",
      "resets_used",
      "created_at",
    )
    .all();
};

export const fetchBestScoreByPlayerId = async (playerId: number) => {
  const { db } = await import("../../src/prisma/db.js");
  return await db.orm.public.scores
    .where({ player_id: playerId })
    .orderBy([
      (s) => s.points.desc(),
      (s) => s.level.desc(),
      (s) => s.outcome.desc(),
      (s) => s.duration.desc(),
    ])
    .select("points", "level", "duration", "outcome", "resets_used")
    .first();
};

export const fetchScores = async (
  { page, items, outcome, juniorsOnly }: ScoresQueryOptions,
) => {
  const { db } = await import("../../src/prisma/db.js");
  const pageSize = items <= 0 ? 20 : Math.min(items, 100);
  const currentPage = page <= 0 ? 1 : page;

  let query = db.sql.public.scores
    .as("s")
    .innerJoin(
      db.sql.public.players.as("p"),
      (f, fns) => fns.eq(f.s.player_id, f.p.id),
    )
    .select((f) => ({
      player_name: f.p.name,
      profile_pic_r2_key: f.p.profile_pic_r2_key,
      level: f.s.level,
      duration: f.s.duration,
      points: f.s.points,
      resets_used: f.s.resets_used,
      outcome: f.s.outcome,
      created_at: f.s.created_at,
    }))
    .select("player_age", (f, fns) =>
      fns.raw`EXTRACT(YEAR FROM AGE(${f.p.date_of_birth}))::integer`.returns({
        codecId: "pg/int4@1",
        nullable: true,
      } as const),
    );

  if (outcome !== undefined) {
    query = query.where((f, fns) => fns.eq(f.s.outcome, outcome));
  }

  if (juniorsOnly) {
    query = query.where((f, fns) =>
      fns.lt(
        fns.raw`EXTRACT(YEAR FROM AGE(${f.p.date_of_birth}))::integer`.returns({
          codecId: "pg/int4@1",
          nullable: true,
        } as const),
        16,
      ),
    );
  }

  const plan = query
    .orderBy((f) => f.s.outcome, { direction: "desc" })
    .orderBy((f) => f.s.level, { direction: "desc" })
    .orderBy((f) => f.s.points, { direction: "desc" })
    .limit(pageSize)
    .offset((currentPage - 1) * pageSize)
    .build();

  return db.query(plan);
};

export const countScores = async (
  outcome?: ScoresQueryOptions["outcome"],
  juniorsOnly?: boolean,
) => {
  const { db } = await import("../../src/prisma/db.js");
  let query = db.sql.public.scores
    .as("s")
    .innerJoin(
      db.sql.public.players.as("p"),
      (f, fns) => fns.eq(f.s.player_id, f.p.id),
    )
    .select("count", (_, fns) =>
      fns.raw`COUNT(*)::integer`.returns("pg/int4@1"),
    );

  if (outcome !== undefined) {
    query = query.where((f, fns) => fns.eq(f.s.outcome, outcome));
  }

  if (juniorsOnly) {
    query = query.where((f, fns) =>
      fns.lt(
        fns.raw`EXTRACT(YEAR FROM AGE(${f.p.date_of_birth}))::integer`.returns({
          codecId: "pg/int4@1",
          nullable: true,
        } as const),
        16,
      ),
    );
  }

  const [result] = await db.query(query.build());
  return result?.count ?? 0;
};
