import { MetadataRoute } from "next";
import PageBaseConfiguration from "@/configuration";
import { GetAllBlogPostSlugs } from "@/data-provider/contentful/provider/blog-post-provider";
import { GetAllGallerySlugs } from "@/data-provider/contentful/provider/gallery-provider";

type ChangeFrequency = NonNullable<
  MetadataRoute.Sitemap[number]["changeFrequency"]
>;

// Every language version gets its own <url> entry carrying the full hreflang
// set, so search engines see each localized page as a first-class URL.
const createLocalizedEntries = (
  baseUrl: URL,
  defaultLocale: string,
  paths: { [locale: string]: string },
  lastModified: Date,
  changeFrequency: ChangeFrequency,
  priority: number,
): MetadataRoute.Sitemap => {
  const languages: { [locale: string]: string } = {};
  for (const [locale, path] of Object.entries(paths)) {
    languages[locale] = `${baseUrl}${path}`;
  }
  if (languages[defaultLocale]) {
    languages["x-default"] = languages[defaultLocale];
  }

  return Object.keys(paths).map((locale) => ({
    url: languages[locale],
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages },
  }));
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = PageBaseConfiguration();
  const { baseUrl, defaultLocale, supportedLocales } = config;

  const [blogPosts, galleryPosts] = await Promise.all([
    GetAllBlogPostSlugs(),
    GetAllGallerySlugs(),
  ]);

  // Unprefixed routes only redirect, so the sitemap lists the localized URLs.
  const pages = ["blog", "welcome", "me", "pictures", "coaster"].flatMap(
    (route) =>
      createLocalizedEntries(
        baseUrl,
        defaultLocale,
        Object.fromEntries(
          supportedLocales.map((locale) => [locale, `${locale}/${route}`]),
        ),
        new Date(),
        "weekly",
        route === "blog" ? 1 : 0.5,
      ),
  );

  const blogPostEntries = blogPosts.flatMap((post) =>
    createLocalizedEntries(
      baseUrl,
      defaultLocale,
      {
        de: `de/blog/article/${post.slugDE}`,
        en: `en/blog/article/${post.slugEN}`,
      },
      post.publishedAt,
      "monthly",
      1,
    ),
  );

  const galleryEntries = galleryPosts.flatMap((gallery) =>
    createLocalizedEntries(
      baseUrl,
      defaultLocale,
      {
        de: `de/pictures/gallery/${gallery.slugDE}`,
        en: `en/pictures/gallery/${gallery.slugEN}`,
      },
      gallery.publishedAt,
      "monthly",
      0.8,
    ),
  );

  return [...pages, ...blogPostEntries, ...galleryEntries];
}
