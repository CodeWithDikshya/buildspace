"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, Clock, Code, Star } from "lucide-react";
import { DifficultyBadge } from "@/components/common/difficulty-badge";
import { features, footerLinks, steps } from "@/content/landing";
import { PROJECTS } from "@/content/projects";
import { cn } from "@/lib/utils";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-linear-to-r from-purple-600 to-indigo-600 font-semibold text-white transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-purple-500/60 focus-visible:outline-none";

function Logo() {
  return (
    <span className="flex items-center gap-2">
      <span className="flex size-9 items-center justify-center rounded-lg bg-linear-to-br from-purple-600 to-indigo-600">
        <Code className="size-5 text-white" />
      </span>
      <span className="text-xl font-bold text-gray-900">BuildSpace</span>
    </span>
  );
}

function SectionHeading({ title, text }: { title: string; text: string }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <h2 className="text-3xl font-bold text-balance text-gray-900 md:text-4xl">
        {title}
      </h2>
      <p className="mt-2 text-gray-600">{text}</p>
    </div>
  );
}

/** Slides content up a little when it scrolls into view. */
function Rise({ delay = 0, children }: { delay?: number; children: ReactNode }) {
  return (
    <motion.div
      initial={{ y: 24 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}

export function LandingPage({ stats }: { stats: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-linear-to-br from-purple-50 via-white to-indigo-50">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0">
          <motion.div
            animate={{ x: [0, 100, 0], y: [0, 50, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 left-10 size-72 rounded-full bg-purple-300/30 blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -100, 0], y: [0, -50, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            className="absolute right-10 bottom-20 size-96 rounded-full bg-indigo-300/30 blur-3xl"
          />
        </div>

        <header className="relative z-10 container mx-auto flex items-center justify-between gap-4 px-4 py-6">
          <Logo />
          <nav aria-label="Account" className="flex items-center gap-2 text-sm sm:gap-4">
            <Link
              href="/sign-in"
              className="rounded-lg px-2 py-2 font-medium whitespace-nowrap text-gray-700 hover:text-purple-700"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className={cn(primaryButton, "hidden px-4 py-2 sm:inline-flex")}
            >
              Get started
            </Link>
          </nav>
        </header>

        <main className="relative z-10">
          <section className="container mx-auto px-4 pt-14 pb-20 text-center md:pt-20">
            <h1 className="mx-auto max-w-4xl text-4xl font-bold text-balance text-gray-900 md:text-6xl">
              Learn to code by building{" "}
              <span className="bg-linear-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                real projects
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-balance text-gray-600 md:text-xl">
              Short courses teach you the skill. Project briefs get you to use
              it. Streaks and XP keep you coming back.
            </p>
            <div className="mt-10 mb-14 flex flex-col justify-center gap-4 sm:flex-row">
              <Link href="/sign-up" className={cn(primaryButton, "px-8 py-4")}>
                Start learning free <ArrowRight className="size-5" />
              </Link>
              <a
                href="#projects"
                className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-8 py-4 font-semibold text-gray-900 transition-colors hover:bg-gray-50"
              >
                See the projects
              </a>
            </div>
            {stats}
          </section>

          <section id="features" className="container mx-auto scroll-mt-8 px-4 py-20">
            <SectionHeading
              title="What you get"
              text="Everything here works today, and all of it is free."
            />
            <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, i) => (
                <Rise key={feature.title} delay={(i % 3) * 0.08}>
                  <div className="h-full rounded-2xl bg-white p-6 shadow-md">
                    <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-linear-to-br from-purple-600 to-indigo-600">
                      <feature.icon className="size-6 text-white" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-gray-900">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </div>
                </Rise>
              ))}
            </div>
          </section>

          <section id="projects" className="container mx-auto scroll-mt-8 px-4 py-20">
            <SectionHeading
              title="Projects you'll build"
              text="Each one has a clear brief and ideas for taking it further."
            />
            <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2 lg:grid-cols-3">
              {PROJECTS.map((project, i) => (
                <Rise key={project.slug} delay={(i % 3) * 0.08}>
                  <div className="flex h-full flex-col rounded-2xl border border-purple-100 bg-white p-6">
                    <div>
                      <DifficultyBadge difficulty={project.difficulty} />
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-gray-900">
                      {project.title}
                    </h3>
                    <p className="mt-1 mb-5 text-sm text-gray-600">
                      {project.summary}
                    </p>
                    <div className="mt-auto flex justify-between text-sm text-gray-600">
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-4" /> About {project.hours} h
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Star className="size-4 fill-yellow-400 text-yellow-400" />
                        {project.points} XP
                      </span>
                    </div>
                  </div>
                </Rise>
              ))}
            </div>
          </section>

          <section id="how-it-works" className="container mx-auto scroll-mt-8 px-4 py-20">
            <SectionHeading
              title="How it works"
              text="Three steps from signing up to something you can show."
            />
            <ol className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
              {steps.map((step) => (
                <li key={step.number} className="text-center">
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-linear-to-br from-purple-600 to-indigo-600 text-xl font-bold text-white"
                  >
                    {step.number}
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-gray-900">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">{step.description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="container mx-auto px-4 py-20">
            <div className="mx-auto max-w-5xl rounded-3xl bg-linear-to-r from-purple-700 to-indigo-700 p-10 text-center md:p-16">
              <h2 className="text-3xl font-bold text-balance text-white md:text-4xl">
                Ready to build your first project?
              </h2>
              <p className="mx-auto mt-4 mb-8 max-w-xl text-lg text-white/90">
                Start with a one-page portfolio. You only need a browser and a
                text editor.
              </p>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-purple-700 transition-colors hover:bg-purple-50"
              >
                Create a free account <ArrowRight className="size-4" />
              </Link>
            </div>
          </section>
        </main>

        <footer className="relative z-10 border-t border-gray-200 bg-white/50">
          <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row">
            <Logo />
            <nav
              aria-label="Footer"
              className="flex flex-wrap justify-center gap-6 text-sm text-gray-600"
            >
              {footerLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="transition-colors hover:text-purple-700"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
