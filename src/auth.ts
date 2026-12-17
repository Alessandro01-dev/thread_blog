import { cache } from "react";
import { isValidObjectId } from "mongoose";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { Author } from "@/models/Author";

const getSessionAuthor = cache(async (id: string) => {
  if (!isValidObjectId(id)) return null;
  await connectToDatabase();
  return Author.findById(id).select("name surname avatar").lean();
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string")
          return null;

        await connectToDatabase();
        const user = await Author.findOne({ email }).lean();
        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        return {
          id: String(user._id),
          name: `${user.name} ${user.surname}`.trim(),
          email: user.email,
          image: user.avatar,
        };
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      const author = token.sub ? await getSessionAuthor(token.sub) : null;

      if (!author || !token.sub) {
        return { ...session, user: undefined } as unknown as typeof session;
      }

      if (session.user) {
        session.user.id = token.sub;
        session.user.name = `${author.name} ${author.surname}`.trim();
        session.user.image = author.avatar ?? "";
      }
      return session;
    },
  },
});
