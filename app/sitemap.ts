import { deviceGuides, guidePath } from "@/lib/device-guides"
import { MetadataRoute } from "next"
import { getAllPosts } from "@/lib/mdx"
import { OFFER_UPDATED_AT } from "@/lib/use-case-offers"
import { INDUSTRIES } from "@/lib/industries"
import { COMPETITORS } from "@/lib/competitors"
import { SITE_URL } from "@/lib/site"
import { PRODUCT_REVIEWED_AT } from "@/lib/product-answers"

// Bump when a static page materially changes. A fresh Date() on every build
// told Google everything changed daily, which it learns to ignore.
const STATIC_UPDATED = new Date("2026-09-04")

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL
  const posts = getAllPosts()

  const staticPages: MetadataRoute.Sitemap = [
    ...deviceGuides.map(({ id }) => ({
      url: baseUrl + guidePath(id),
      lastModified: new Date("2026-12-18"),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${baseUrl}/knowledge-base`, lastModified: new Date("2026-12-18"), changeFrequency: "monthly", priority: 0.8 },
    {
      url: baseUrl,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/features`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/hosts`,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/free-digital-signage`,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/digital-signage-ad-revenue`,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/airbnb-welcome-book-generator`,
      lastModified: new Date("2026-10-28"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/get-started`,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/devices`,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/players/fire-tv`,
      lastModified: new Date(PRODUCT_REVIEWED_AT),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/digital-signage-for`,
      lastModified: new Date(OFFER_UPDATED_AT),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/alternative-to`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    ...COMPETITORS.map((c) => ({
      url: `${baseUrl}/alternative-to/${c.slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...INDUSTRIES.map((i) => ({
      url: `${baseUrl}/digital-signage-for/${i.slug}`,
      lastModified: new Date(OFFER_UPDATED_AT),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/privacy`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ]

  const blogPosts: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }))

  return [...staticPages, ...blogPosts]
}
