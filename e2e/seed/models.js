const mongoose = require("mongoose");

const { Schema } = mongoose;

const AuthorSchema = new Schema(
  {
    name: { type: String, required: true },
    surname: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: {
      type: String,
      required: function () {
        return !this.googleId && !this.githubId;
      },
    },
    googleId: { type: String },
    githubId: { type: String },
    avatar: {
      type: String,
      required: false,
      default:
        "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3485.jpg?w=360",
    },
    blogPosts: [{ type: Schema.Types.ObjectId, ref: "blogPost", default: [] }],
    comments: [{ type: Schema.Types.ObjectId, ref: "comment", default: [] }],
  },
  { timestamps: true, strict: true },
);

const BlogPostSchema = new Schema(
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
    content: { type: String, required: true },
  },
  { timestamps: true, strict: true },
);

const CommentSchema = new Schema(
  {
    content: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    blogPost: { type: Schema.Types.ObjectId, ref: "blogPost" },
    author: { type: Schema.Types.ObjectId, ref: "author" },
  },
  { timestamps: true, strict: true },
);

module.exports = {
  Author: mongoose.model("author", AuthorSchema, "authors"),
  BlogPost: mongoose.model("blogPost", BlogPostSchema, "blogPosts"),
  Comment: mongoose.model("comment", CommentSchema, "comments"),
};
