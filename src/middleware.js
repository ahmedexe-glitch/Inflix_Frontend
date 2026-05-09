import { NextResponse } from "next/server";

export function middleware(request) {
  const requestHeaders = new Headers(request.headers);
  const pathname = request.nextUrl.pathname;
  requestHeaders.set("x-pathname", pathname);

  // Domain-like slugs that are common mistakes (link to external site stored as internal path)
  // Redirect to intended external URL to fix 4XX crawl errors
  const domainRedirects = { "/google.com": "https://www.google.com" };
  if (domainRedirects[pathname]) {
    return NextResponse.redirect(domainRedirects[pathname], 301);
  }

  // /category/Anything → 301 to /category/anything (canonical lowercase URL for blog categories)
  const categoryMatch = pathname.match(/^\/category\/(.+)$/);
  if (categoryMatch) {
    try {
      const segment = categoryMatch[1];
      const decoded = decodeURIComponent(segment);
      const lower = decoded.toLowerCase();
      if (decoded !== lower) {
        const canonicalPath = "/category/" + encodeURIComponent(lower);
        return NextResponse.redirect(new URL(canonicalPath, request.url), 301);
      }
    } catch (_) {}
  }

  // /shop → page 1 (no redirect; query ?page=N not used)
  if (pathname === "/shop") {
    requestHeaders.set("x-shop-page", "1");
  }

  // /shop/page with no number → 301 to /shop (canonical)
  if (pathname === "/shop/page") {
    return NextResponse.redirect(new URL("/shop", request.url), 301);
  }

  // /shop/page/1 → 301 to /shop; /shop/page/2, /shop/page/3, ... → 200
  const shopPageMatch = pathname.match(/^\/shop\/page\/(\d+)$/);
  if (shopPageMatch) {
    const page = shopPageMatch[1];
    const pageNum = parseInt(page, 10);
    if (pageNum < 1 || pageNum === 1) {
      return NextResponse.redirect(new URL("/shop", request.url), 301);
    }
    requestHeaders.set("x-shop-page", page);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}
