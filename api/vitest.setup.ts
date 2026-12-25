import { config } from "dotenv";
import crypto from "crypto"

config({ path: ".env.test" });

const { db } = await import("../src/prisma/db.js");

const playerId = 1;

const testPlayer = await db.orm.public.players.where({ id: playerId }).first();
if (!testPlayer) {
  await db.orm.public.players.create({
    id: playerId,
    guid: crypto.randomUUID().toString(),
    email: "test@example.com",
    name: "Test Player",
    created_at: new Date(),
  });
}

console.log(`Test user created with ID ${playerId}`);
