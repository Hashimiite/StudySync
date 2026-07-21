import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        StudySync
      </h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-400">
        Find study partners and groups that match how you learn.
      </p>
      <Link href="/login" className={buttonClasses("primary", "mt-2")}>
        Get started
      </Link>
    </main>
  );
}
