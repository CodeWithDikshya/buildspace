import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Award, Code } from "lucide-react";
import { PrintButton } from "@/components/common/print-button";
import { db } from "@/components/schema/drizzle";
import { certificates } from "@/components/schema";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Certificate of completion | BuildSpace",
  // Anyone with the link can open it, but search engines shouldn't list it
  robots: { index: false },
};

type Props = PageProps<"/certificates/[id]">;

export default function CertificatePage({ params }: Props) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gray-100 p-4 print:bg-white print:p-0">
      <Suspense fallback={<p className="text-gray-600">Loading certificate…</p>}>
        <Certificate params={params} />
      </Suspense>
    </main>
  );
}

async function Certificate({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const certificate = await db.query.certificates.findFirst({
    where: eq(certificates.id, id),
  });
  if (!certificate) notFound();

  return (
    <>
      <article className="w-full max-w-3xl border-8 border-double border-purple-700 bg-white px-6 py-12 text-center text-gray-900 shadow-xl print:shadow-none md:px-16 md:py-16">
        <p className="flex items-center justify-center gap-2 font-bold text-purple-800">
          <Code className="size-5" /> BuildSpace
        </p>
        <h1 className="mt-8 font-serif text-3xl md:text-5xl">
          Certificate of completion
        </h1>
        <p className="mt-8 text-gray-600">Awarded to</p>
        <p className="mt-2 text-2xl font-bold wrap-break-word md:text-4xl">
          {certificate.learnerName}
        </p>
        <p className="mt-6 text-gray-600">for finishing every lesson of</p>
        <p className="mt-2 text-xl font-semibold text-balance md:text-2xl">
          {certificate.courseTitle}
        </p>
        <Award className="mx-auto mt-8 size-12 text-purple-700" />
        <p className="mt-4 text-gray-700">{formatDate(certificate.issuedAt)}</p>
        <p className="mt-6 text-xs break-all text-gray-500">
          Certificate ID: {certificate.id}
        </p>
      </article>
      <div className="flex items-center gap-4 print:hidden">
        <PrintButton />
        <Link
          href="/achievements"
          className="text-sm text-purple-800 underline-offset-4 hover:underline"
        >
          Back to BuildSpace
        </Link>
      </div>
    </>
  );
}
