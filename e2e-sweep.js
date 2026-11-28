const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  const base = "http://localhost:8918";
  const routes = [["products","/products"],["product-detail",null],["wishlist","/wishlist"],["login","/login"],["signup","/signup"],["about","/about"],["contact","/contact"],["profile","/profile"],["notfound","/no-such-page"]];
  for (const [name, route] of routes) {
    let url = route;
    if (name === "product-detail") {
      await page.goto(base + "/products", { waitUntil: "networkidle", timeout: 45000 });
      await page.waitForTimeout(2000);
      const link = page.locator("a[href*='/product/']").first();
      if (await link.count()) { await link.click(); await page.waitForTimeout(1500); }
    } else {
      await page.goto(base + route, { waitUntil: "networkidle", timeout: 45000 });
      await page.waitForTimeout(1500);
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `/tmp/shots/sweep-${name}-bottom.png` });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: `/tmp/shots/sweep-${name}-top.png` });
    console.log("shot", name);
  }
  await browser.close();
  console.log("sweep done");
})().catch(e => { console.error(e.message); process.exit(1); });
