import { defineCollection, z } from "astro:content";

// One post = one .mdx file in src/content/posts/
// Photos stay on Cloudinary; only URLs and captions live here.
const posts = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    excerpt: z.string(),
    camera: z.string().optional(),
    film: z.string().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().url().optional(),
    coverCaption: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
