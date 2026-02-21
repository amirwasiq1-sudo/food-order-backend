import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ⬆️ go from config → backend
dotenv.config({ path: path.join(__dirname, "../.env") });

if (!process.env.STRIPE_SECRET_KEY) {
  console.error("❌ STRIPE_SECRET_KEY NOT FOUND after env load");
  process.exit(1);
}
