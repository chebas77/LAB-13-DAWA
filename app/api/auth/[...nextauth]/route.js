import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import {
  findUserByEmail,
  isLocked,
  increaseFailedAttempts,
  resetFailedAttempts,
} from "../../../lib/users";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),

    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),

    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: { label: "Email", type: "email", required: true },
        password: { label: "Password", type: "password", required: true },
      },

      async authorize(credentials) {
        const user = findUserByEmail(credentials.email);

        if (!user) {
          throw new Error("Email no registrado");
        }

        if (isLocked(user)) {
          throw new Error("Cuenta bloqueada. Inténtalo más tarde.");
        }

        const match = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!match) {
          increaseFailedAttempts(user);
          throw new Error("Contraseña incorrecta");
        }

        resetFailedAttempts(user);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
