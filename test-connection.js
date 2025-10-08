import postgres from "postgres";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const sql = postgres(process.env.DATABASE_URL, { ssl: "require" });

async function test() {
  try {
    const result = await sql`SELECT NOW()`;
    console.log("✅ Connection successful:", result[0]);
  } catch (error) {
    console.error("❌ Connection failed:", error.message);
  } finally {
    await sql.end();
  }
}

test();
