const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  let browser = await chromium.launch({
      executablePath: process.env.CHROME || chromium.executablePath(),
      args: ["--no-sandbox"],
    }),
    errors = [],
    pages = [];
  async function page(width = 1280, height = 720) {
    let p = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
    });
    pages.push(p);
    p.on("pageerror", (err) => {
      errors.push(err);
      console.error(err.message);
    });
    p.on("dialog", (d) => d.accept());
    p.setDefaultTimeout(4300);
    await p.goto("http://127.0.0.1:8080/");
    return p;
  }
  try {
    let p = await page(844, 390),
      click = (s) => p.click(s);
    await click("#admin");
    assert.equal(await p.locator("#lab").count(),0);
    await click("#savePrefs");
    await click('[data-go="login"]');
    assert.equal(await p.locator("#demo").count(),0);
    await p.close();
    console.log("PASS mobile dashboard");
    let a = await page(),
      b = await page(960, 540);
    await a.fill("#username", "วี" + Date.now());
    await b.fill("#username", "เดี่ยว" + Date.now());
    for (let q of [a, b]) {
      for (let s of [
        "#login",
        "[data-create=senior-boy]",
        "[data-stand=career]",
        "[data-go=lobby]",
        "[data-mode=coop]",
      ])
        await q.locator(s).first().click();
    }
    await a.click("#start");
    await a.waitForSelector("#begin");
    let room = (await a.locator("h1").innerText()).split(" ").at(-1);
    await b.fill("#room-id", room);
    await b.click("#join");
    await b.click("#ready");
    await a.waitForTimeout(1500);
    await a.click("#ready");
    await a.click("#begin");
    for (let q of [a, b]) await q.waitForSelector("#pause");
    await a.waitForTimeout(3400);
    await a.click("#rally");
    await b.click("#rally");
    await a.waitForTimeout(500);
    assert.match(await a.innerText("#rally"), /รวมพล 1[6-8][0-9]/);
    console.log("PASS two clients + rally");
    assert.equal(errors.length, 0);
  } catch (e) {
    for (let q of pages)
      if (!q.isClosed()) console.log((await q.innerText("body")).slice(-340));
    throw e;
  } finally {
    await browser.close();
  }
})();
