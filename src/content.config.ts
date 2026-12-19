import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const articles = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.string(),
    lang: z.enum(["en", "es"]),
    translationSlug: z.string(),
    section: z.enum(["monograph", "essays"]),
    numeral: z.string(),
    metaBadge: z.string(),
    cover: z.string().optional(),
    coverCaption: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = { articles };
