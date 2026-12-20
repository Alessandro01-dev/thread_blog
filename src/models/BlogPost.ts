import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";

const blogPostSchema = new Schema(
  {
    category: { type: String, required: true },
    title: { type: String, required: true },
    cover: { type: String, required: true },
    readTime: {
      value: { type: Number, required: true },
      unit: { type: String, required: true },
    },
    author: { type: Schema.Types.ObjectId, ref: "author" },
    comments: [{ type: Schema.Types.ObjectId, ref: "comment", default: [] }],
    likes: [{ type: Schema.Types.ObjectId, ref: "author", default: [] }],
    content: { type: String, required: true },
  },
  { timestamps: true, strict: true },
);

export type BlogPostDoc = InferSchemaType<typeof blogPostSchema>;

export const BlogPost =
  (models.blogPost as Model<BlogPostDoc>) ||
  model<BlogPostDoc>("blogPost", blogPostSchema, "blogPosts");
