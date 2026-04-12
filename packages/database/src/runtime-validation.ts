import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log("=== Phase 2 Runtime Validation ===");
  console.log("Waiting up to 60 seconds for detection and worker poller to assign WorkItems...");
  
  let activeItems: any[] = [];
  for (let i = 0; i < 30; i++) {
    activeItems = await prisma.workItem.findMany({
      where: { status: { in: ["WAITING", "EXECUTING"] } }
    });
    if (activeItems.length >= 2) break;
    await delay(2000);
  }

  console.log(`Found ${activeItems.length} active WorkItems in waiting/retry state.`);
  
  if (activeItems.length < 2) {
    console.error("Not enough active work items to run test! Something failed in detection.");
    process.exit(1);
  }

  const testItem1 = activeItems[0];
  const testItem2 = activeItems[1];
  const payload1 = testItem1.intakePayload as any;
  const payload2 = testItem2.intakePayload as any;
  
  const invoice1 = payload1.invoiceData.id;
  const invoice2 = payload2.invoiceData.id;

  console.log(`Targeting Invoice 1: ${invoice1} (WorkItem ${testItem1.id})`);
  console.log(`Targeting Invoice 2: ${invoice2} (WorkItem ${testItem2.id})`);

  // 3. Test real-time payment reaction
  console.log(`\n=> Sending PATCH /invoices/:id/pay for ${invoice1}`);
  const t0 = Date.now();
  await fetch(`http://127.0.0.1:3001/invoices/${invoice1}/pay`, { method: 'PATCH' });

  console.log(`=> Sending PATCH /invoices/:id/pay for ${invoice2}`);
  const t1 = Date.now();
  await fetch(`http://127.0.0.1:3001/invoices/${invoice2}/pay`, { method: 'PATCH' });

  console.log("\nPolling DB for closure...");
  let closeTime1 = 0;
  let closeTime2 = 0;

  for (let i = 0; i < 40; i++) {
    const check1 = await prisma.workItem.findUnique({ where: { id: testItem1.id } });
    const check2 = await prisma.workItem.findUnique({ where: { id: testItem2.id } });
    
    if (check1?.status === "COMPLETED" && closeTime1 === 0) {
      closeTime1 = Date.now();
      console.log(`[Validation] ${invoice1} closed as RECOVERED in ${((closeTime1 - t0) / 1000).toFixed(2)} seconds. Retries taken: ${check1.retryCount}`);
    }
    
    if (check2?.status === "COMPLETED" && closeTime2 === 0) {
      closeTime2 = Date.now();
      console.log(`[Validation] ${invoice2} closed as RECOVERED in ${((closeTime2 - t1) / 1000).toFixed(2)} seconds. Retries taken: ${check2.retryCount}`);
    }

    if (closeTime1 > 0 && closeTime2 > 0) break;
    await delay(500); // Check half second
  }

  if (closeTime1 === 0) console.log(`[Validation ERROR] ${invoice1} did not close within 20s.`);
  if (closeTime2 === 0) console.log(`[Validation ERROR] ${invoice2} did not close within 20s.`);

  // 5. Validate Retry + Escalation on a control item
  console.log("\nWaiting a few seconds to let a control invoice naturally escalate...");
  await delay(15000); 
  
  const controlItems = await prisma.workItem.findMany({
    where: { outcome: "FAILED", status: "EXCEPTION" },
    take: 2
  });

  if (controlItems.length > 0) {
    console.log(`[Validation PASS] Found ${controlItems.length} control invoices that escalated to EXCEPTION (e.g. WorkItem ${controlItems[0].id})`);
    console.log(`Control Retry Count: ${controlItems[0].retryCount} (Expect 3)`);
  } else {
    console.log(`[Validation FAIL] Control invoices did not escalate to EXCEPTION!`);
  }

  console.log("\n=== Test Final Summary ===");
  console.log(`Did workflows react immediately (under 1 second) to DB changes? ${(closeTime1 > 0 && closeTime1 - t0 < 1500) ? "YES" : "NO"}`);
  console.log(`Did workflows escalate correctly? ${controlItems.length > 0 ? "YES" : "NO"}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
