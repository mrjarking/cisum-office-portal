import { drizzle } from "drizzle-orm/mysql2";
import { mysqlTable, int, text, timestamp, varchar } from "drizzle-orm/mysql-core";
import dotenv from "dotenv";

dotenv.config();

// Define products table schema inline
const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: int("price").notNull(),
  currency: varchar("currency", { length: 3 }).default("usd").notNull(),
  imageUrl: text("imageUrl"),
  stripeProductId: varchar("stripeProductId", { length: 255 }),
  stripePriceId: varchar("stripePriceId", { length: 255 }),
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

const db = drizzle(process.env.DATABASE_URL);

const productsData = [
  {
    name: "2Z Showcase in Ho Chi Minh City",
    description: "Experience an unforgettable night with 2Z at the showcase in Ho Chi Minh City. Join us for an exclusive performance featuring the latest hits and special surprises.",
    price: 3000, // $30.00 in cents
    currency: "usd",
    imageUrl: "https://cdn.cisumverse.com/admin/cisum/show/57c61c8c6829a4f7cda2b1ca13644f9a.jpg",
    active: 1,
  },
];

async function seedProducts() {
  try {
    console.log("Starting to seed products...");
    
    for (const product of productsData) {
      await db.insert(products).values(product);
      console.log(`✓ Added: ${product.name}`);
    }
    
    console.log("\n✅ Successfully seeded all products!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding products:", error);
    process.exit(1);
  }
}

seedProducts();
