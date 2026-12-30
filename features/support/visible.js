// Content fades in from opacity 0, which Playwright still counts as visible.
// This waits until the element and all of its ancestors are actually shown.
export async function isShown(locator, { requireText = true, timeout = 5_000 } = {}) {
  try {
    await locator.first().waitFor({ state: "visible", timeout });
    const handle = await locator.first().elementHandle();
    await locator.page().waitForFunction(
      ([element, needText]) => {
        const box = element.getBoundingClientRect();
        if (!box.width || !box.height) return false;
        if (needText && !element.innerText.trim()) return false;
        const shown = (node) => node.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        if (!shown(element)) return false;
        // A wrapper can be shown while its animated children are still transparent.
        const content = "h1, h2, h3, p, span, a";
        if (!needText || element.matches(content)) return true;
        return [...element.querySelectorAll(content)].some(shown);
      },
      [handle, requireText],
      { timeout },
    );
    return true;
  } catch {
    return false;
  }
}
