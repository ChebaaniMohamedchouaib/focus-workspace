const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  console.log("Navigating to http://localhost:3000");
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  console.log("Waiting for Service Worker to register and install...");
  await page.waitForFunction(() => {
    return navigator.serviceWorker.ready.then(sw => sw.active.state === 'activated');
  });
  console.log("Service Worker is active!");

  console.log("Simulating offline mode...");
  await page.setOfflineMode(true);
  
  console.log("Reloading page offline...");
  try {
    await page.reload({ waitUntil: 'networkidle0', timeout: 10000 });
    const content = await page.content();
    if (content.includes("Focus Workspace")) {
      console.log("SUCCESS! Page loaded offline.");
    } else {
      console.log("FAILED! Page loaded but missing expected content.");
    }
  } catch (err) {
    console.error("FAILED! Offline reload threw an error:", err.message);
  }
  
  await browser.close();
})();
