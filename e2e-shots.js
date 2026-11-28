const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  const base = "http://localhost:8918";

  // 0. Home page
  await page.goto(base + "/", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "/tmp/shots/0-home.png" });

  // 1. Products page, add two items to cart
  await page.goto(base + "/products", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(2500);
  const btns = page.locator("button:has-text('Add to Cart')");
  const n = await btns.count();
  console.log("add-to-cart buttons:", n);
  if (n > 0) {
    await btns.nth(0).click();
    await page.waitForTimeout(600);
    // close modal if open
    const close = page.locator("[aria-label='Close'], button:has-text('×'), button:has-text('Continue')").first();
    if (await close.count()) { await close.click().catch(() => {}); }
    await page.keyboard.press("Escape");
    if (n > 1) {
      await btns.nth(1).click();
      await page.waitForTimeout(600);
      await page.keyboard.press("Escape");
    }
  }
  await page.screenshot({ path: "/tmp/shots/1-products.png" });

  // 2. Cart
  await page.goto(base + "/cart", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "/tmp/shots/2-cart.png", fullPage: false });

  // 3. Checkout - fill billing + card + coupon
  await page.goto(base + "/checkout", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const inputs = page.locator("form input");
  await page.locator("form input[type='text']").nth(0).fill("Ahmed");
  await page.locator("form input[type='text']").nth(1).fill("Massoud Co");
  await page.locator("form input[type='text']").nth(2).fill("12 Tahrir St");
  await page.locator("form input[type='text']").nth(3).fill("3rd floor");
  await page.locator("form input[type='text']").nth(4).fill("Cairo");
  await page.locator("form input[type='text']").nth(5).fill("01027111958");
  await page.locator("form input[type='email']").fill("ahmed@example.com");
  await page.locator("label[for='card']").click();
  await page.locator("input[placeholder='1234 5678 9012 3456']").fill("4242424242424242");
  await page.locator("input[placeholder='MM/YY']").fill("12/28");
  await page.locator("input[placeholder='123']").fill("123");
  await page.locator("xpath=//input[@placeholder='1234 5678 9012 3456']/following::input[1]").fill("Ahmed Massoud");
  await page.locator("input[placeholder='Coupon Code (try SAVE10)']").fill("SAVE10");
  await page.locator("button:has-text('Apply Coupon')").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "/tmp/shots/3-checkout.png", fullPage: true });

  // 4. Place order
  await page.locator("button:has-text('Place Order')").click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "/tmp/shots/4-order-success.png", fullPage: true });

  // 5. Profile orders
  await page.goto(base + "/profile", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.35));
  await page.screenshot({ path: "/tmp/shots/5-profile-orders.png" });

  await browser.close();
  console.log("done");
})().catch((e) => { console.error(e.message); process.exit(1); });
