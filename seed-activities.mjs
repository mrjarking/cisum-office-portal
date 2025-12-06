import { drizzle } from "drizzle-orm/mysql2";
import { mysqlTable, int, text, timestamp, varchar } from "drizzle-orm/mysql-core";
import dotenv from "dotenv";

dotenv.config();

// Define activities table schema inline
const activities = mysqlTable("activities", {
  id: int("id").autoincrement().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  eventDate: timestamp("eventDate").notNull(),
  year: int("year").notNull(),
  location: varchar("location", { length: 255 }),
  coverImageUrl: text("coverImageUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

const db = drizzle(process.env.DATABASE_URL);

const activitiesData = [
  {
    title: "🎉 HOBBY HORIZON Free Tickets —Winners Announcement！",
    description: "Congrats to these lucky winners 🎫 Thank you all for participating in our HOBBY HORIZON event!",
    eventDate: new Date("2024-12-01"),
    year: 2024,
    location: "Online Event",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum/show/2d9c53c7b03303c405813b6958fc6793.jpg"
  },
  {
    title: "Cisumverse, the world's first Web3 platform dedicated to supporting independent artists throughout their entire career journey, is officially live, making its global debut in Vietnam.",
    description: "Cisumverse, the world's first Web3 music platform dedicated to supporting independent artists across their entire career journey, will officially launch on November 18 at the Capital Theatre in Ho Chi Minh City, Vietnam.",
    eventDate: new Date("2024-11-18"),
    year: 2024,
    location: "Ho Chi Minh City, Vietnam",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum/show/57c61c8c6829a4f7cda2b1ca13644f9a.jpg"
  },
  {
    title: "Cisumverse Launches in Vietnam: The World's First Web3 Platform Dedicated to the Full Lifecycle of Independent Artists",
    description: "On November 18, at the Capital Theatre in Ho Chi Minh City, Cisumverse — the world's first Web3 music platform dedicated to the full lifecycle development of independent artists — officially launched with a spectacular event.",
    eventDate: new Date("2024-11-18"),
    year: 2024,
    location: "Capital Theatre, Ho Chi Minh City",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum/show/160c2b3af2e86d1bf1e2473d58982b86.jpg"
  },
  {
    title: "[Highlights] Structural Breakdown × The Bugs crush their \"Emerge\" 2025 Joint Tour overseas!",
    description: "One week, two countries, four cities—Structural Breakdown and The Bugs brought the sharp edges of Chinese indie, planting folk soul, rock grit, and Miao roots deep into Chiang Mai's night breeze, Bangkok's energy, and Hanoi's underground pulse.",
    eventDate: new Date("2025-01-15"),
    year: 2025,
    location: "Southeast Asia Tour",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum//show/62f3de17492407fa7d7cf46491dd2941.png"
  },
  {
    title: "Structural Breakdown × The Bugs \"Emerge\" in Southeast Asia StarNest powers Chinese indie music onto the Asian stage!",
    description: "Titled Emerge, Structural Breakdown and The Bugs just wrapped up a fiery four-city run through Hangzhou, Chongqing, Guiyang, and Kunming. Now they're taking it further—straight to Thailand and Vietnam for an international debut.",
    eventDate: new Date("2025-01-10"),
    year: 2025,
    location: "Thailand & Vietnam",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum//show/2a43b70d42c16f46f27f4c48346b0603.png"
  },
  {
    title: "From Saigon to Bali: Nghịch shares their passion and dreams through music",
    description: "Nghịch, the punk force from Hanoi, Vietnam, has made their mark on the Southeast Asian music scene this September with two stunning performances: a high-energy solo show in Saigon and a cross-ocean reunion in Bali.",
    eventDate: new Date("2024-09-20"),
    year: 2024,
    location: "Saigon & Bali",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum/app/4205fba1bc4b9eff5cb3ee1dd6dce685.jpg"
  },
  {
    title: "Vietnamese independent artist MINH, along with the band, set the stage ablaze in Taoyuan with their latest single \"Gossip,\" and their next stop is Korea's ZANDARI!",
    description: "The three-day music festival, held from August 29 to 31, concluded with a vibrant celebration. MINH's soothing, emotional vocals combined with the band's powerful performance sparked enthusiastic interaction with the audience.",
    eventDate: new Date("2024-08-31"),
    year: 2024,
    location: "Taoyuan, Taiwan",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum/app/5baf9445380bdc80dad90d4aecb77178.jpg"
  },
  {
    title: "When Vietnamese Rock Meets Taiwanese Milk Tea: A Recap of Nghịch's First Visit to Taiwan",
    description: "This August, Nghịch brought their youthful edge, rebellious spirit, and radiant freedom to perform in their debut on the island of Taiwan.",
    eventDate: new Date("2024-08-15"),
    year: 2024,
    location: "Taiwan",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum/app/2760ffb407c57dc48f2043d7d06dcc96.jpg"
  },
  {
    title: "Musical Reunion in Taiwan's Summer: MINH Brings New Single \"Gossip\" to the Taoyuan Pearl Coast International Music Festival!",
    description: "Vietnamese independent artist MINH, still echoing from his performance at the Red Voice Surge music festival in Taiwan this past May, is once again drawn to this land as the tides of late summer roll in.",
    eventDate: new Date("2024-08-29"),
    year: 2024,
    location: "Taoyuan Pearl Coast",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum/app/416f12a78a762dd168f9a0b5188330cc.jpg"
  },
  {
    title: "Rising Vietnamese Indie Musician Vũ Thanh Vân Officially Signs with StarNest, Embarking on an International Journey!",
    description: "Recently, the rising Vietnamese indie musician Vũ Thanh Vân officially signed with StarNest, becoming the third Vietnamese artist to join after Nghịch and MINH. This marks a significant turning point in Vũ Thanh Vân's music career.",
    eventDate: new Date("2024-07-15"),
    year: 2024,
    location: "Vietnam",
    coverImageUrl: "https://cdn.cisumverse.com/admin/cisum/app/41584268630398ad452e59abbcc78812.jpg"
  }
];

async function seedActivities() {
  try {
    console.log("Starting to seed activities...");
    
    for (const activity of activitiesData) {
      await db.insert(activities).values(activity);
      console.log(`✓ Added: ${activity.title.substring(0, 50)}...`);
    }
    
    console.log("\n✅ Successfully seeded all activities!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding activities:", error);
    process.exit(1);
  }
}

seedActivities();
