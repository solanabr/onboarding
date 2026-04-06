/**
 * Seed script — creates or updates an admin user.
 *
 * Usage:
 *   MONGODB_URI=mongodb+srv://... ADMIN_USERNAME=leadsadmin ADMIN_PASSWORD=secret npx tsx scripts/seed-admin.ts
 *
 * Optional env vars:
 *   ADMIN_ROLE=superadmin|guide  (default: superadmin)
 *   ADMIN_DISPLAY_NAME="My Name" (default: same as username)
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

async function main() {
  const uri = process.env.MONGODB_URI;
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  const role = process.env.ADMIN_ROLE || "superadmin";
  const displayName = process.env.ADMIN_DISPLAY_NAME || username;

  if (!uri || !username || !password) {
    console.error(
      "Usage: MONGODB_URI=... ADMIN_USERNAME=... ADMIN_PASSWORD=... npx tsx scripts/seed-admin.ts"
    );
    process.exit(1);
  }

  await mongoose.connect(uri);

  const hashed = await bcrypt.hash(password, 12);
  const refCode = username.toLowerCase();

  const result = await mongoose.connection.collection("admins").updateOne(
    { username: username.toLowerCase() },
    {
      $set: {
        username: username.toLowerCase(),
        password: hashed,
        role,
        displayName,
        refCode,
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  if (result.upsertedCount) {
    console.log(`Admin created: ${username} (role: ${role})`);
  } else {
    console.log(`Admin updated: ${username} (role: ${role})`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
