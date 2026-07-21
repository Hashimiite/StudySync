import Link from "next/link";
import { LoginForm } from "./LoginForm";
import { Alert } from "@/components/ui/Alert";

type Props = {
  searchParams: Promise<{ resetSuccess?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const resetSuccess = params.resetSuccess === "1";

  return (
    <div>
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Log in</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Welcome back. Enter your details to continue.
      </p>

      {resetSuccess && (
        <div className="mt-4">
          <Alert variant="success">Password updated. Log in with your new password.</Alert>
        </div>
      )}

      <LoginForm />

      <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-zinc-900 hover:underline dark:text-zinc-50">
          Sign up
        </Link>
      </p>
    </div>
  );
}
