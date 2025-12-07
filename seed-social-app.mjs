import mysql from "mysql2/promise";

async function seed() {
  console.log("Seeding social media and app downloads...");

  const connection = await mysql.createConnection(process.env.DATABASE_URL);

  try {
    // Social Media
    const socialMediaData = [
      ["Facebook", "https://www.facebook.com/people/Cisumverse/61578931391138/", "Facebook", 1],
      ["Instagram", "https://www.instagram.com/cisum.verse", "Instagram", 2],
      ["X (Twitter)", "https://x.com/Cisumverse", "Twitter", 3],
      ["YouTube", "https://www.youtube.com/@Cisumverse", "Youtube", 4],
    ];

    for (const [platform, url, icon, sortOrder] of socialMediaData) {
      await connection.execute(
        "INSERT INTO socialMedia (platform, url, icon, sortOrder) VALUES (?, ?, ?, ?)",
        [platform, url, icon, sortOrder]
      );
      console.log(`✓ Added social media: ${platform}`);
    }

    // App Downloads
    const appDownloadsData = [
      ["iOS", "https://apps.apple.com/hk/app/cisumverse/id6752841151", 1],
      ["Android", "https://play.google.com/store/apps/details?id=com.cisum.verse", 2],
      ["APK", "https://cdn.cisumverse.com/app/cisum/apk/prod/cisumverse-latest.apk", 3],
    ];

    for (const [platform, url, sortOrder] of appDownloadsData) {
      await connection.execute(
        "INSERT INTO appDownloads (platform, url, sortOrder) VALUES (?, ?, ?)",
        [platform, url, sortOrder]
      );
      console.log(`✓ Added app download: ${platform}`);
    }

    console.log("✓ Seeding completed!");
  } finally {
    await connection.end();
  }
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
