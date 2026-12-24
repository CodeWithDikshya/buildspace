import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">We can&apos;t find that page</h1>
      <p className="text-gray-600">The link may be old, or typed wrongly.</p>
      <Link href="/" className="font-medium text-purple-700 underline underline-offset-4">
        Go to the home page
      </Link>
    </main>
  );
}
