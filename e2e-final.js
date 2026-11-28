const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  const base = "http://localhost:8918";
  await page.goto(base + "/products", { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.evaluate(() => {
    const mk = (id, daysAgo, total, status, name) => ({
      id, date: new Date(Date.now() - daysAgo*864e5).toISOString(),
      items: [{ id: 1, title: "Essence Mascara Lash Princess", price: 9.99, quantity: 2, image: "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp" }],
      subtotal: total, discount: 0, coupon: null, shipping: 0, total,
      billing: { name, street: "12 Tahrir St", apartment: "", city: "Cairo", phone: "010", email: "a@b.com" },
      payment: { method: "card", last4: "4242" }, status
    });
    localStorage.setItem("orders", JSON.stringify([
      mk("EX-A1", 0, 129.50, "Processing", "Ahmed"),
      mk("EX-A2", 1, 89.99, "Shipped", "Mona"),
      mk("EX-A3", 2, 210.00, "Delivered", "Omar"),
      mk("EX-A4", 4, 54.25, "Delivered", "Sara"),
      mk("EX-A5", 6, 76.00, "Cancelled", "Khaled")
    ]));
  });
  // dashboard tabs
  await page.goto(base + "/dashboard", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "/tmp/shots/d1-overview.png" });
  await page.locator("button:has-text('Orders')").first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "/tmp/shots/d2-orders.png", fullPage: false });
  await page.locator("button:has-text('Products')").first().click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "/tmp/shots/d3-products.png" });
  // red navbar on home
  await page.goto(base + "/", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: "/tmp/shots/d4-home-rednav.png" });
  // login page red
  await page.goto(base + "/login", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "/tmp/shots/d5-login.png" });
  await browser.close();
  console.log("final shots done");
})().catch(e => { console.error(e.message); process.exit(1); });
