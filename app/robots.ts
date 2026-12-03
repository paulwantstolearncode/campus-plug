import type { MetadataRoute } from "next";

// robots.txt. Disallow entries are prefix matches, so /admin also covers
// /admin/sales and /dashboard covers /dashboard/record-sale etc. Only
// routes that actually exist are listed (the app has no /signup route —
// /login handles both sign-in and sign-up). The account and transaction
// pages below are logged-in-only and should never enter search indexes.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/login",
        "/new",
        "/dashboard",
        "/auth",
        "/orders",
        "/messages",
        "/favorites",
        "/checkout",
        "/disputes",
        "/reviews/new",
      ],
    },
    sitemap: "https://campuspluggh.com/sitemap.xml",
  };
}
