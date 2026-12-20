import { collection, config, fields } from "@keystatic/core";

const storage = import.meta.env.DEV
  ? { kind: "local" as const }
  : {
      kind: "github" as const,
      repo: "abindran/abindran.com" as const,
      pathPrefix: "apps/blog",
    };

const tags = fields.array(fields.text({ label: "Tag" }), {
  label: "Tags",
  itemLabel: (props) => String(props.value),
});

const shared = {
  title: fields.slug({
    name: { label: "Title" },
    slug: { label: "Slug" },
  }),
  description: fields.text({
    label: "Description",
    validation: { length: { min: 1, max: 160 } },
  }),
  publishedAt: fields.date({ label: "Published" }),
  updatedAt: fields.date({ label: "Updated" }),
  tags,
  draft: fields.checkbox({ label: "Draft", defaultValue: false }),
};

const image = fields.image({
  label: "Image",
  directory: "src/assets/uploads",
  publicPath: "/uploads/",
});

const imageAlt = fields.text({
  label: "Alt text",
  validation: { length: { max: 200 } },
  description: "Add a description of the image.",
});

const body = fields.mdx({ label: "Body" });

export default config({
  storage,
  ui: {
    brand: { name: "Abindran Blog" },
    navigation: ["posts", "notes", "series", "chapters"],
  },
  collections: {
    posts: collection({
      label: "Posts",
      slugField: "title",
      path: "src/content/posts/*",
      format: { contentField: "content" },
      schema: { ...shared, image, imageAlt, content: body },
    }),
    notes: collection({
      label: "Notes",
      slugField: "title",
      path: "src/content/notes/*",
      format: { contentField: "content" },
      schema: { ...shared, image, imageAlt, content: body },
    }),
    series: collection({
      label: "Series",
      slugField: "title",
      path: "src/content/series/*",
      format: { data: "yaml" },
      schema: { ...shared },
    }),
    chapters: collection({
      label: "Chapters",
      slugField: "title",
      path: "src/content/chapters/**",
      format: { contentField: "content" },
      schema: {
        ...shared,
        series: fields.text({ label: "Series" }),
        order: fields.integer({ label: "Order", validation: { min: 1 } }),
        image,
        imageAlt,
        content: body,
      },
    }),
  },
});
