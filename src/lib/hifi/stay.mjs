// @ts-check
// Keeps a visitor of the walk-in street inside it. The site's own pages open in a window over the
// street (app/walk/PageWindow.tsx), and these rules say where each address belongs.

/** The name of that window. A page finds out from it that it is inside the street. */
export const WINDOW = "jagdamba-hall";
/** Set while Google or the mobile sign-in, which cannot open in a window, has the whole tab. */
export const AWAY = "jagdamba-hall-away";
/** Asks the street to open a page: a cancelable event on window, with the address as its detail. */
export const OPEN_PAGE = "hall-page";

/**
 * page: opens in the window. street: closes it. plan: closes it and opens the planner.
 * signin: needs the whole tab for a moment. staff: the driver and admin screens, which are their own.
 * away: another site. other: a phone number, a file and so on, left to the browser.
 * @param {string} href @param {string} origin
 * @returns {{ kind: "page" | "street" | "plan" | "signin" | "staff" | "away" | "other", at: string }}
 */
export function whereTo(href, origin) {
  let url;
  try {
    url = new URL(href, origin);
  } catch {
    return { kind: "other", at: "" };
  }
  if (!/^https?:$/.test(url.protocol)) return { kind: "other", at: "" };
  if (url.origin !== origin) return { kind: "away", at: url.href };
  const { pathname, search, hash } = url;
  const at = pathname + search + hash;
  if (pathname === "/") return { kind: hash === "#build-package" ? "plan" : "street", at };
  // /hifi is its old address (next.config.mjs).
  if (pathname === "/walk" || pathname === "/hifi") return { kind: "street", at };
  if (pathname.startsWith("/api/auth/")) return { kind: "signin", at };
  if (/^\/(admin|drive|cms-preview)(\/|$)/.test(pathname)) return { kind: "staff", at };
  if (/^\/(api|_next)(\/|$)/.test(pathname)) return { kind: "other", at };
  return { kind: "page", at };
}

export const inWindow = () => typeof window !== "undefined" && window.name === WINDOW && window.parent !== window;

/** Tells the street which page its window is on, or what was asked for. @param {{ at: string, title?: string } | { close: true }} news */
export function tellStreet(news) {
  window.parent.postMessage({ hall: news }, window.location.origin);
}

/** Gives a sign-in page the whole tab. The theme script brings the visitor back to the street afterwards. @param {string} href */
export function signInAt(href) {
  if (inWindow() || window.location.pathname === "/walk") markAway();
  (inWindow() ? window.parent : window).location.assign(href);
}
export function markAway() {
  try {
    sessionStorage.setItem(AWAY, String(Date.now()));
  } catch {
    // Without storage they come back to the normal pages.
  }
}
export function markBack() {
  try {
    sessionStorage.removeItem(AWAY);
  } catch {
    // Nothing was kept.
  }
}

/** Use in place of router.push where a page moves the visitor on by itself. @param {{ push(href: string): void }} router @param {string} href */
export function goTo(router, href) {
  const { kind, at } = whereTo(href, window.location.origin);
  if (inWindow() && kind !== "page") return tellStreet({ at });
  if (window.location.pathname === "/walk" && kind === "page" && !window.dispatchEvent(new CustomEvent(OPEN_PAGE, { detail: at, cancelable: true }))) return;
  router.push(href);
}

/**
 * Part of the script in the root layout that runs before anything is drawn. In the window it marks
 * the page, so its header and footer never show. In the tab it returns a visitor who left the street to sign in.
 */
export const stayScript = `
  try {
    if (window.parent !== window) {
      if (window.name === '${WINDOW}') document.documentElement.dataset.hall = '';
    } else {
      var away = Number(sessionStorage.getItem('${AWAY}'));
      if (away) {
        sessionStorage.removeItem('${AWAY}');
        var path = location.pathname;
        if (Date.now() - away < 9e5 && !/^\\/(walk|hifi|admin|drive)(\\/|$)/.test(path)) {
          location.replace(path === '/' ? '/walk' : '/walk?page=' + encodeURIComponent(path + location.search));
        }
      }
    }
  } catch (e) {}
`;
