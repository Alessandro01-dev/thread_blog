const readline = require("node:readline/promises");
const { randomBytes } = require("node:crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { Author, BlogPost, Comment } = require("./models");

const authorsData = require("./authorsData");
const blogPostsData = require("./blogPostData");
const commentsData = require("./commentsData");

const ALLOWED_DATABASES = [
  "thread_blog",
  "thread_blog_dev",
  "thread_blog_test",
];
const PRODUCTION_DATABASE = "thread_blog";

const getDatabaseName = (url) => {
  try {
    return new URL(url).pathname.replace(/^\//, "");
  } catch {
    return "";
  }
};

const confirmIfProduction = async (dbName) => {
  if (dbName !== PRODUCTION_DATABASE) return;

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const answer = await rl.question(
    `This will ERASE and reseed the PRODUCTION database "${dbName}". Type its name to continue: `,
  );
  rl.close();

  if (answer.trim() !== dbName) {
    throw new Error("Confirmation failed: nothing was changed.");
  }
};

const pickRandomLikes = (authors) => {
  const count = Math.floor(Math.random() * authors.length);
  return [...authors]
    .sort(() => Math.random() - 0.5)
    .slice(0, count)
    .map((author) => author._id);
};

const seedDB = async () => {
  try {
    const dbName = getDatabaseName(process.env.DB_URL ?? "");
    if (!ALLOWED_DATABASES.includes(dbName)) {
      throw new Error(
        `Refusing to seed database "${dbName}". Allowed: ${ALLOWED_DATABASES.join(", ")}.`,
      );
    }
    console.log(`Target database: ${dbName}`);
    await confirmIfProduction(dbName);

    await mongoose.connect(process.env.DB_URL);

    await Author.deleteMany({});
    await BlogPost.deleteMany({});
    await Comment.deleteMany({});
    console.log("Database cleared! 🧹");

    const authorsWithHashedPasswords = await Promise.all(
      authorsData.map(async (author) => ({
        ...author,
        password: await bcrypt.hash(randomBytes(32).toString("hex"), 10),
      })),
    );

    const createdAuthors = await Author.create(authorsWithHashedPasswords);
    console.log(`- Created ${createdAuthors.length} authors`);

    const postsWithAuthors = blogPostsData.map((post) => ({
      ...post,
      author:
        createdAuthors[Math.floor(Math.random() * createdAuthors.length)]._id,
      likes: pickRandomLikes(createdAuthors),
    }));
    const createdPosts = await BlogPost.create(postsWithAuthors);
    const totalLikes = createdPosts.reduce(
      (sum, post) => sum + post.likes.length,
      0,
    );
    console.log(
      `- Created ${createdPosts.length} blog posts (${totalLikes} likes)`,
    );

    const finalComments = [];
    createdPosts.forEach((post, index) => {
      const startIndex = index * 10;
      const postCommentsBlock = commentsData.slice(startIndex, startIndex + 10);

      postCommentsBlock.forEach((commentObj) => {
        finalComments.push({
          content: commentObj.content,
          rating: commentObj.rating,
          blogPost: post._id,
          author:
            createdAuthors[Math.floor(Math.random() * createdAuthors.length)]
              ._id,
        });
      });
    });

    const createdComments = await Comment.create(finalComments);
    console.log(`- Created ${createdComments.length} comments (10 per post)`);

    for (const post of createdPosts) {
      const postCommentsIds = createdComments
        .filter((c) => c.blogPost.equals(post._id))
        .map((c) => c._id);

      await BlogPost.findByIdAndUpdate(post._id, {
        $set: { comments: postCommentsIds },
      });
    }
    console.log("- Updated blog posts with comment references");

    console.log("Database Seeded Successfully! 🌱");
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Error during seeding:", err);
    process.exit(1);
  }
};

seedDB();
