import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";

processDueJobs()
  .then(async (summary) => {
    console.log(
      `Processed ${summary.processed} job(s): ${summary.completed} completed, ${summary.failed} failed.`,
    );
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    await prisma.$disconnect();
    process.exit(1);
  });
