import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Keep the map tests independent of the public tile provider's rate and availability.
  await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());
});

test("the full site renders without horizontal overflow", async ({ page }) => {
  for (const [path, title] of [
    ["/", /don't plan everything/i],
    ["/discover", /discover nearby/i],
    ["/places/nandi-hills-sunrise", /first light at nandi hills/i],
    ["/adventure", /random adventure/i],
    ["/saved", /saved places/i],
    ["/plan", /plan a day out/i],
    ["/trips", /my trips/i],
    ["/trips/not-on-this-device", /couldn’t be found|unavailable|not found/i],
    ["/map", /explore the map/i],
    ["/about", /a little free time/i],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.ok(), path).toBeTruthy();
    await expect(page.getByRole("heading", { name: title, level: 1 }), path).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), path).toBeTruthy();
  }
});

test("home search, view, location and filters narrow the catalog", async ({ page }, info) => {
  await page.goto("/");
  const form = page.getByRole("form", { name: "Find local experiences" });
  await form.getByLabel("Budget").selectOption("0");
  await form.getByLabel("Category").selectOption("nature");
  await form.getByRole("button", { name: "Find experiences" }).click();
  await expect(page).toHaveURL(/\/discover\?.*budget=0.*category=nature/);
  const results = page.getByRole("region", { name: "Experience results" });
  const cards = results.getByRole("article");
  await expect(cards.first()).toBeVisible();
  for (const card of await cards.all()) {
    await expect(card).toContainText("Nature");
    await expect(card).toContainText("Free");
  }
  await results.getByRole("button", { name: "List view" }).click();
  await expect(results.getByRole("button", { name: "List view" })).toHaveAttribute("aria-pressed", "true");
  await results.getByLabel("Sort experiences").selectOption("duration");
  if (info.project.name !== "desktop") {
    await results.getByRole("button", { name: /filters/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.getByRole("searchbox", { name: "Search experiences" }).fill("not-a-real-place");
  await expect(results.getByRole("heading", { name: "No experiences found" })).toBeVisible();
  await results.getByRole("button", { name: "Clear search and filters" }).click();
  await page.getByLabel("Location", { exact: true }).selectOption("Indiranagar");
  await expect(results.getByRole("link", { name: "Coffee by the Window" })).toBeVisible();
  await expect(results.getByRole("link", { name: "First Light at Nandi Hills" })).toHaveCount(0);
});

test("gallery, saved-place persistence and add to plan work across routes", async ({ page }) => {
  await page.goto("/places/nandi-hills-sunrise");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.getByRole("img", { name: /gallery photo 2/i })).toBeVisible();
  await page.getByRole("button", { name: "Save experience", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unsave experience" })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/saved");
  await page.reload();
  await expect(page.getByRole("link", { name: "First Light at Nandi Hills" })).toBeVisible();
  await page.getByLabel("Saved category").selectOption("food");
  await expect(page.getByRole("heading", { name: "No saved places match" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: "Add to plan" }).click();
  await page.getByRole("button", { name: "Remove First Light at Nandi Hills from saved" }).click();
  await expect(page.getByRole("heading", { name: "No saved places yet" })).toBeVisible();
  await page.goto("/plan");
  await expect(page.getByRole("heading", { name: "Already in your plan" })).toBeVisible();
  await expect(page.getByText("First Light at Nandi Hills", { exact: true })).toBeVisible();
});

test("random picks stay within the filters and can be rerolled", async ({ page }) => {
  await page.goto("/adventure");
  const main = page.getByRole("main");
  await main.getByLabel("Category").selectOption("nature");
  await main.getByLabel("Budget per person").selectOption("0");
  await main.getByRole("button", { name: "Surprise me" }).click();
  const result = main.getByRole("region", { name: "Your random adventure" });
  await expect(result.getByRole("heading", { name: "Why this pick?" })).toBeVisible();
  const card = result.getByRole("article");
  await expect(card).toContainText("Nature");
  await expect(card).toContainText("Free");
  const first = await card.getByRole("heading").innerText();
  await result.getByRole("button", { name: "Pick another" }).click();
  await expect(card.getByRole("heading")).not.toHaveText(first);
  await expect(card).toContainText("Free");
  await main.getByLabel("Category").selectOption("nightlife");
  await main.getByRole("button", { name: "Surprise me" }).click();
  await expect(result.getByRole("heading", { name: "No adventures match" })).toBeVisible();
});

test("the map filters pins and opens the selected experience", async ({ page }, info) => {
  await page.goto("/map");
  const map = page.locator(".leaflet-container");
  await expect(map).toBeVisible();
  await expect(map.getByText("OpenStreetMap", { exact: true })).toBeVisible();
  const where = page.getByRole("combobox", { name: "Search near" });
  await where.fill("Cubbon");
  await where.press("Enter");
  await expect(where).toHaveValue("Cubbon Park");
  await page.getByRole("group", { name: "Experience category" }).getByRole("button", { name: "Nature" }).click();
  await map.locator(".leaflet-marker-icon[title='Under the Rain Trees']").click();
  await expect(map.getByRole("heading", { name: "Under the Rain Trees" })).toBeVisible();
  await expect(map.getByRole("link", { name: "View experience" })).toHaveAttribute("href", "/places/cubbon-park-morning");
  if (info.project.name !== "desktop") {
    await page.getByRole("group", { name: "Map or list view" }).getByRole("button", { name: "List" }).click();
    await expect(page.getByRole("heading", { name: "Nearby experiences" })).toBeVisible();
  }
});

test("plans validate, recalculate, persist and share to a fresh browser", async ({ page, browser }) => {
  await page.goto("/plan");
  const people = page.getByLabel("People", { exact: true });
  await people.fill("0");
  const generate = page.getByRole("button", { name: "Generate itinerary" });
  await generate.click();
  await expect(people).toHaveAttribute("aria-invalid", "true");
  await people.fill("1");
  await page.getByLabel("Time available").selectOption("480");
  await page.getByLabel("Group budget (₹)").fill("2000");
  await generate.click();
  const timeline = page.getByRole("region", { name: "Your timeline" });
  await expect(timeline).toBeVisible();
  const estimates = page.getByRole("region", { name: "Trip estimates" });
  await expect(estimates.getByText(/remaining$/)).toBeVisible();
  const stops = timeline.getByRole("article");
  const first = await stops.nth(0).getByRole("heading").innerText();
  const second = await stops.nth(1).getByRole("heading").innerText();
  await timeline.getByRole("button", { name: `Move ${second} earlier` }).click();
  await expect(stops.nth(0).getByRole("heading")).toHaveText(second);
  await timeline.getByRole("button", { name: `Replace ${second}` }).click();
  await timeline.getByRole("button", { name: /^Choose / }).first().click();
  await expect(stops.nth(0).getByRole("heading")).not.toHaveText(second);
  const beforeRemoval = await estimates.getByText(/at stops/).innerText();
  await timeline.getByRole("button", { name: `Remove ${first}` }).click();
  await expect(timeline.getByRole("heading", { name: first })).toHaveCount(0);
  await expect(estimates.getByText(/at stops/)).not.toHaveText(beforeRemoval);
  await timeline.getByRole("button", { name: "Add stop" }).click();
  await timeline.getByRole("searchbox", { name: "Find a stop" }).fill(first);
  await timeline.getByRole("button", { name: `Add ${first}` }).click();
  await expect(timeline.getByRole("heading", { name: first })).toBeVisible();
  await page.getByLabel("Trip name").fill("Saturday wander");
  await page.getByRole("button", { name: "Save trip", exact: true }).click();
  await expect(page.getByText("Trip saved to My trips", { exact: true })).toBeVisible();
  await page.goto("/trips");
  await page.getByRole("link", { name: /Saturday wander/ }).click();
  await expect(page).toHaveURL(/\/trips\/[^?]+$/);
  await expect(page.getByRole("heading", { name: "Saturday wander", level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Share trip" }).click();
  const shareUrl = await page.getByRole("textbox", { name: "Shareable link" }).inputValue();
  const fresh = await browser.newPage();
  try {
    await fresh.goto(shareUrl);
    await expect(fresh.getByRole("heading", { name: "Saturday wander", level: 1 })).toBeVisible();
    await expect(fresh.getByRole("heading", { name: "Your timeline" })).toBeVisible();
  } finally {
    await fresh.close();
  }
  await page.getByRole("button", { name: /clone trip|duplicate trip/i }).click();
  await expect(page.getByRole("heading", { name: /Saturday wander.*copy|copy.*Saturday wander/i, level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Edit trip" }).click();
  await page.getByLabel("Trip name").fill("Sunday wander");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.goto("/trips");
  await page.getByRole("link", { name: /Sunday wander/ }).click();
  await page.getByRole("button", { name: "Delete trip", exact: true }).click();
  await page.getByRole("button", { name: "Delete saved trip" }).click();
  await expect(page.getByRole("heading", { name: "Saved trips" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Sunday wander/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Saturday wander/ })).toBeVisible();
});
