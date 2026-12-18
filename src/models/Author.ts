import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";

const authorSchema = new Schema(
  {
    name: { type: String, required: true },
    surname: {
      type: String,
      default: "",
      required: function (this: { googleId?: string; githubId?: string }) {
        return !this.googleId && !this.githubId;
      },
    },
    email: { type: String, required: true, unique: true },
    password: {
      type: String,
      required: function (this: { googleId?: string; githubId?: string }) {
        return !this.googleId && !this.githubId;
      },
    },
    googleId: { type: String },
    githubId: { type: String },
    avatar: { type: String },
    blogPosts: [{ type: Schema.Types.ObjectId, ref: "blogPost", default: [] }],
    comments: [{ type: Schema.Types.ObjectId, ref: "comment", default: [] }],
    favorites: [{ type: Schema.Types.ObjectId, ref: "blogPost", default: [] }],
  },
  { timestamps: true, strict: true },
);

export type AuthorDoc = InferSchemaType<typeof authorSchema>;

export const Author =
  (models.author as Model<AuthorDoc>) ||
  model<AuthorDoc>("author", authorSchema, "authors");
