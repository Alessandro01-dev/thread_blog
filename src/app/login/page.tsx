import WelcomeSection from "@/components/WelcomeSection";

const ERROR_MESSAGES: Record<string, string> = {
  EmailInUse:
    "This email is already registered with a password. Log in with email and password instead.",
  NoEmail: "We could not get a verified email address from that provider.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;
  const code = Array.isArray(error) ? error[0] : error;
  const message = code
    ? (ERROR_MESSAGES[code] ?? "Could not sign in. Please try again.")
    : undefined;

  return <WelcomeSection error={message} />;
}
