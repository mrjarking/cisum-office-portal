import { drizzle } from "drizzle-orm/mysql2";
import { int, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

const quickLinks = mysqlTable("quickLinks", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  url: text("url").notNull(),
  icon: varchar("icon", { length: 50 }),
  sortOrder: int("sortOrder").default(0).notNull(),
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

const db = drizzle(process.env.DATABASE_URL);

const initialQuickLinks = [
  {
    title: "企业邮箱",
    description: "访问官方企业邮箱系统",
    url: "https://mail.cisum.hk",
    icon: "Mail",
    sortOrder: 1,
    active: 1,
  },
  {
    title: "飞书办公系统",
    description: "访问官方办公协作平台",
    url: "https://larksuite.com",
    icon: "ExternalLink",
    sortOrder: 2,
    active: 1,
  },
  {
    title: "官网",
    description: "访问CISUM官方网站",
    url: "http://www.cisumverse.com",
    icon: "Globe",
    sortOrder: 3,
    active: 1,
  },
];

async function seed() {
  console.log("Seeding quick links...");
  
  for (const link of initialQuickLinks) {
    await db.insert(quickLinks).values(link);
    console.log(`✓ Created: ${link.title}`);
  }
  
  console.log("✓ Quick links seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error seeding quick links:", error);
  process.exit(1);
});
