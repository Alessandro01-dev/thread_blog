# Thread Blog

A publishing platform for writing and reading articles, built as a single full-stack Next.js application. Readers can browse articles and discuss them in rated comments. Registered users can publish their own articles with a rich-text editor and cover images.

Live demo: [https://threadblog.vercel.app](https://threadblog.vercel.app)

## Features

- Paginated article feed, newest first
- Search by title with suggestions while typing, and a category filter
- Article page with cover image, category, reading time, author and sanitized rich-text content
- Reading time calculated automatically on the server from the article text
- Comments with a star rating, newest first, loaded progressively in a side panel; authors can delete their own comments
- Registration and login with email and password, or with GitHub or Google (OAuth 2.0)
- Article creation, editing and deletion for the author, with a rich-text editor, category selection and cover image
- Cover images uploaded directly from the browser to Cloudinary through server-signed requests (JPG, PNG or WebP, up to 5 MB), or provided as a URL; images no longer in use are removed from Cloudinary
- User profile: change name and profile photo; users without a photo get a monogram avatar
- Light and dark mode, remembered across visits
- Custom 404 page
- Responsive layout

## Roadmap

- Favorites to read articles later
- Welcome page for first-time visitors

## Tech stack

| Area           | Technology                                                    |
| -------------- | ------------------------------------------------------------- |
| Framework      | Next.js (App Router, Server Components, Server Actions)       |
| Language       | TypeScript                                                    |
| Database       | MongoDB Atlas with Mongoose                                   |
| Authentication | Auth.js (credentials, GitHub and Google OAuth, JWT), bcryptjs |
| Media          | Cloudinary (signed direct uploads)                            |
| UI             | Bootstrap, React-Bootstrap, Lucide icons, React Hot Toast     |
| Editor         | Quill (react-quill-new), React Select, React Dropzone         |
| Testing        | Playwright (end-to-end)                                       |
| Hosting        | Vercel                                                        |

## Architecture

- Server Components read from MongoDB directly through Mongoose, so pages are rendered on the server without an intermediate API layer.
- Mutations (login, signup, comments, articles) are Server Actions. Route Handlers exist only where the browser needs an HTTP endpoint: Auth.js, comment pagination, search suggestions and the upload signature.
- The database connection is cached across invocations to suit a serverless environment.

## Security

- Passwords are hashed with bcrypt; sessions are signed JWTs managed by Auth.js.
- The author of an article or comment always comes from the session, never from the request body. Only the owner can edit or delete an article, and only the owner can delete a comment; both checks run on the server.
- A session whose user no longer exists in the database is treated as signed out.
- An OAuth sign-in is never linked to an existing email-and-password account, to prevent account takeover through a pre-registered email.
- All input is validated on the server. Article HTML is sanitized both before saving and before rendering.
- Upload signatures are issued only to authenticated users and lock the target folder, the allowed formats and the maximum dimensions. The 5 MB size limit is checked in the browser.

## Getting started

Requirements: Node.js 22 or later, a MongoDB database (for example on Atlas) and a Cloudinary account.

```bash
npm install
```

Create a `.env.local` file in the project root:

```dotenv
DB_URL=
AUTH_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
```

`AUTH_SECRET` can be generated with `npx auth secret`. The OAuth credentials come from a GitHub OAuth App and a Google OAuth client whose callback URLs are `http://localhost:3000/api/auth/callback/github` and `http://localhost:3000/api/auth/callback/google`. Use a dedicated development database (see [Databases](#databases)), then fill it with demo data and start the development server:

```bash
npm run seed:dev
npm run dev
```

The app is available at `http://localhost:3000`.

## Databases

The project uses one database per environment, all on the same MongoDB cluster. Only the database name in `DB_URL` changes:

| Environment | Database           | Configured in   |
| ----------- | ------------------ | --------------- |
| Production  | `thread_blog`      | Vercel          |
| Development | `thread_blog_dev`  | `.env.local`    |
| End-to-end  | `thread_blog_test` | `e2e/.env.test` |

The seed script empties a database and fills it with 10 authors, 50 articles and 500 comments. The seeded authors are demo content and cannot be signed in to: sign up or use GitHub or Google to try the app. The script only accepts the three names above, and for production it asks you to type the database name before erasing anything.

```bash
npm run seed:dev     # reads DB_URL from .env.local
npm run seed:prod    # reads DB_URL from .env.prod (git-ignored)
```

`seed:prod` is also how the public demo is restored to its initial state.

## End-to-end tests

The Playwright suite lives in `e2e/` and runs against the app started with a dedicated test database. Before each run it wipes that database and seeds it with 10 authors, 50 articles and 500 comments.

Create `e2e/.env.test` with the connection string of a database whose name ends with `thread_blog_test` (the setup refuses to run against any other database):

```dotenv
DB_URL=
```

Then, from the `e2e/` folder:

```bash
npm install
npx playwright install chromium
npm test
```

## Project structure

```text
src/
  app/          routes, layouts, Server Actions and Route Handlers
  components/   UI components
  lib/          data access, sanitization, upload helpers
  models/       Mongoose models
  hooks/        client-side hooks
e2e/
  tests/        Playwright specs
  seed/         seed script and mock data, shared by the test and seed commands
```
