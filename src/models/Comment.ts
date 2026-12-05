import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";

const commentSchema = new Schema(
  {
    content: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    blogPost: { type: Schema.Types.ObjectId, ref: "blogPost" },
    author: { type: Schema.Types.ObjectId, ref: "author" },
  },
  { timestamps: true, strict: true },
);

export type CommentDoc = InferSchemaType<typeof commentSchema>;

export const Comment =
  (models.comment as Model<CommentDoc>) ||
  model<CommentDoc>("comment", commentSchema, "comments");
