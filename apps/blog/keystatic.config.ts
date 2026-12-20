import { collection, config, fields, singleton } from "@keystatic/core";

const storage = import.meta.env.DEV
  ? { kind: "local" as const }
  : {
      kind: "github" as const,
      repo: "abindran/abindran.com" as const,
    };

const path = {
  posts: import.meta.env.DEV
    ? "src/content/posts/*"
    : "apps/blog/src/content/posts/*",
  notes: import.meta.env.DEV
    ? "src/content/notes/*"
    : "apps/blog/src/content/notes/*",
  series: import.meta.env.DEV
    ? "src/content/series/*"
    : "apps/blog/src/content/series/*",
  chapters: import.meta.env.DEV
    ? "src/content/chapters/**"
    : "apps/blog/src/content/chapters/**",
  uploads: import.meta.env.DEV
    ? "src/assets/uploads"
    : "apps/blog/src/assets/uploads",
  projects: import.meta.env.DEV
    ? "content-bridge/projects/*"
    : "apps/main/src/content/projects/*",
  profile: import.meta.env.DEV
    ? "content-bridge/profile/profile"
    : "packages/profile/profile",
} as const;

const tags = fields.array(fields.text({ label: "Tag" }), {
  label: "Tags",
  itemLabel: (props) => String(props.value),
});

const projectTags = fields.array(
  fields.text({
    label: "Tag",
    validation: {
      length: { min: 1, max: 80 },
      pattern: {
        regex: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        message: "Use lowercase slug tags (a-z, 0-9, hyphens)",
      },
    },
  }),
  {
    label: "Tags",
    validation: { length: { max: 8 } },
    itemLabel: (props) => String(props.value),
  },
);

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
  directory: path.uploads,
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
    navigation: ["profile", "projects", "posts", "notes", "series", "chapters"],
  },
  singletons: {
    profile: singleton({
      label: "Profile",
      path: path.profile,
      format: { data: "json" },
      schema: {
        name: fields.text({
          label: "Name",
          validation: { length: { min: 1, max: 80 } },
        }),
        bio: fields.text({
          label: "Bio",
          multiline: true,
          validation: { length: { max: 280 } },
        }),
        role: fields.text({
          label: "Role or focus",
          validation: { length: { max: 120 } },
        }),
        sameAs: fields.array(fields.url({ label: "URL" }), {
          label: "sameAs",
          validation: { length: { max: 8 } },
          itemLabel: (props) => String(props.value),
        }),
        email: fields.text({
          label: "Email",
          validation: { length: { max: 254 } },
        }),
      },
    }),
  },
  collections: {
    projects: collection({
      label: "Projects",
      slugField: "title",
      path: path.projects,
      format: { data: "yaml" },
      schema: {
        title: fields.slug({
          name: {
            label: "Title",
            validation: { length: { min: 1, max: 120 } },
          },
          slug: { label: "Slug" },
        }),
        description: fields.text({
          label: "Description",
          multiline: true,
          validation: { length: { min: 1, max: 280 } },
        }),
        tags: projectTags,
        links: fields.array(
          fields.object({
            label: fields.text({
              label: "Label",
              validation: { length: { min: 1, max: 40 } },
            }),
            href: fields.url({ label: "Href" }),
          }),
          {
            label: "Links",
            validation: { length: { min: 1, max: 4 } },
            itemLabel: (props) =>
              `${String(props.fields.label.value)} · ${String(props.fields.href.value)}`,
          },
        ),
        order: fields.integer({ label: "Order", validation: { min: 1 } }),
        draft: fields.checkbox({ label: "Draft", defaultValue: false }),
      },
    }),
    posts: collection({
      label: "Posts",
      slugField: "title",
      path: path.posts,
      format: { contentField: "content" },
      schema: { ...shared, image, imageAlt, content: body },
    }),
    notes: collection({
      label: "Notes",
      slugField: "title",
      path: path.notes,
      format: { contentField: "content" },
      schema: { ...shared, image, imageAlt, content: body },
    }),
    series: collection({
      label: "Series",
      slugField: "title",
      path: path.series,
      format: { data: "yaml" },
      schema: { ...shared },
    }),
    chapters: collection({
      label: "Chapters",
      slugField: "title",
      path: path.chapters,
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
