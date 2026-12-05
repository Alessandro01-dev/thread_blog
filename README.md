# Thread Blog

A publishing platform for writing and reading articles, built as a single full-stack Next.js application. Readers can browse articles and discuss them in rated comments. Registered users can publish their own articles with a rich-text editor and cover images.

Live demo: [https://threadblog.vercel.app](https://threadblog.vercel.app)

## Features

- Paginated article feed, newest first
- Article page with cover image, category, reading time, author and sanitized rich-text content
- Comments with a star rating, loaded progressively in a side panel; authors can delete their own comments
- Registration and login with email and password, plus a one-click guest account for demos
- Protected article creation with a rich-text editor, category selection, reading time and cover image
- Cover images uploaded directly from the browser to Cloudinary through server-signed requests (JPG, PNG or WebP, up to 5 MB), or provided as a URL
- Responsive layout

## Roadmap

- Login with GitHub and Google (OAuth 2.0)
- Article search and category filter
- Edit and delete own articles
- User profile management
- Favorites to read articles later
- Light and dark mode
- Custom 404 page and newest-first comment ordering

## Tech stack

| Area           | Technology                                                |
| -------------- | --------------------------------------------------------- |
| Framework      | Next.js (App Router, Server Components, Server Actions)   |
| Language       | TypeScript                                                |
| Database       | MongoDB Atlas with Mongoose                               |
| Authentication | Auth.js (credentials provider, JWT session), bcryptjs     |
| Media          | Cloudinary (signed direct uploads)                        |
| UI             | Bootstrap, React-Bootstrap, Lucide icons, React Hot Toast |
| Editor         | Quill (react-quill-new), React Select, React Dropzone     |
| Testing        | Playwright (end-to-end)                                   |
| Hosting        | Vercel                                                    |

## Architecture

- Server Components read from MongoDB directly through Mongoose, so pages are rendered on the server without an intermediate API layer.
- Mutations (login, signup, comments, articles) are Server Actions. Route Handlers exist only where the browser needs an HTTP endpoint: Auth.js, comment pagination and the upload signature.
- The database connection is cached across invocations to suit a serverless environment.

## Security

- Passwords are hashed with bcrypt; sessions are signed JWTs managed by Auth.js.
- The author of an article or comment always comes from the session, never from the request body, and only the owner can delete a comment.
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
```

`AUTH_SECRET` can be generated with `npx auth secret`. Then start the development server:

```bash
npm run dev
```

The app is available at `http://localhost:3000`.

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
  seed/         seed script and mock data for the test database
```
