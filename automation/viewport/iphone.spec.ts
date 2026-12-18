import { devices, expect, test } from "@playwright/test";
import { siteUrl } from "../fixtures.ts";

test(
  "iphone-webkit runs WebKit with the iPhone 15 descriptor viewport",
  { tag: "@REQ-HAR-006" },
  async ({ page, browserName, isMobile, hasTouch }, testInfo) => {
    const descriptor = devices["iPhone 15"];
    expect(browserName).toBe("webkit");
    expect(page.viewportSize()).toEqual(descriptor.viewport);
    expect(isMobile).toBe(descriptor.isMobile);
    expect(hasTouch).toBe(descriptor.hasTouch);
    await page.goto(`${siteUrl("main")}/`);
    expect(
      await page.evaluate(() => ({
        width: window.innerWidth,
        touch: "ontouchstart" in window,
        userAgent: navigator.userAgent,
      })),
    ).toEqual({
      width: descriptor.viewport.width,
      touch: descriptor.hasTouch,
      userAgent: descriptor.userAgent,
    });
    const path = testInfo.outputPath("iphone-viewport.png");
    await page.screenshot({ fullPage: true, path });
    await testInfo.attach("iphone-viewport", {
      path,
      contentType: "image/png",
    });
  },
);
