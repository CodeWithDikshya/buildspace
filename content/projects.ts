import type { Difficulty } from "@/lib/types";

// The project briefs. Add one here and it appears on the site: submissions
// are stored by slug, so don't change a slug once people have submitted.

export interface Project {
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  points: number;
  hours: number;
  skills: string[];
  requirements: string[];
  stretch: string[];
}

export const PROJECTS: Project[] = [
  {
    slug: "personal-portfolio",
    title: "Personal Portfolio",
    summary: "A one-page site that shows who you are and what you've built.",
    difficulty: "beginner",
    points: 50,
    hours: 6,
    skills: ["HTML", "CSS", "Responsive design"],
    requirements: [
      "Has an intro, a skills section, at least two projects and contact links",
      "Reads well on a phone, a tablet and a laptop",
      "Uses semantic tags such as header, main, section and footer",
      "Every image has useful alt text",
      "Is live on the web, not only on your computer",
    ],
    stretch: [
      "Add a dark mode that remembers the visitor's choice",
      "Score 90 or more for accessibility in Lighthouse",
    ],
  },
  {
    slug: "tip-calculator",
    title: "Tip Calculator",
    summary: "Split a restaurant bill between friends, tip included.",
    difficulty: "beginner",
    points: 50,
    hours: 4,
    skills: ["JavaScript", "DOM events", "Forms"],
    requirements: [
      "Takes the bill, a tip percentage and the number of people",
      "Updates the total and the share per person as you type",
      "Offers quick tip buttons as well as a custom value",
      "Shows a clear message for zero people or a negative bill",
      "Has a reset button that clears everything",
    ],
    stretch: [
      "Round each share up to a whole number",
      "Remember the last tip percentage with localStorage",
    ],
  },
  {
    slug: "weather-dashboard",
    title: "Weather Dashboard",
    summary: "Search any city and see its weather from a live API.",
    difficulty: "intermediate",
    points: 100,
    hours: 10,
    skills: ["fetch", "async/await", "APIs", "Error states"],
    requirements: [
      "Searches by city name using a real weather API, such as Open-Meteo",
      "Shows the current temperature, conditions, wind and humidity",
      "Shows a forecast for at least five days",
      "Has separate loading, not found and network error states",
      "Lets you switch between Celsius and Fahrenheit",
    ],
    stretch: [
      "Save favourite cities",
      "Draw the forecast as a chart",
    ],
  },
  {
    slug: "expense-tracker",
    title: "Expense Tracker",
    summary: "Record spending, filter it and see where the money goes.",
    difficulty: "intermediate",
    points: 100,
    hours: 12,
    skills: ["React", "State", "Forms", "Charts"],
    requirements: [
      "Add, edit and delete expenses with an amount, category and date",
      "Check the form and explain what's wrong beside each field",
      "Filter by category and by month",
      "Show totals and a chart of spending by category",
      "Keep the data after a page refresh",
    ],
    stretch: [
      "Set a monthly budget and warn when it's nearly used",
      "Export the expenses as a CSV file",
    ],
  },
  {
    slug: "kanban-board",
    title: "Kanban Board",
    summary: "Drag cards from To do to Done, like a small Trello.",
    difficulty: "intermediate",
    points: 120,
    hours: 14,
    skills: ["React", "Drag and drop", "Component design"],
    requirements: [
      "Has at least three columns with cards you can add, edit and delete",
      "Moves cards between columns by dragging",
      "Also moves cards with the keyboard or a menu, without a mouse",
      "Keeps the order of cards after a refresh",
      "Works on a touch screen",
    ],
    stretch: [
      "Add labels and due dates, with a filter for each",
      "Add undo for deleted cards",
    ],
  },
  {
    slug: "full-stack-blog",
    title: "Full-Stack Blog",
    summary: "A blog with accounts, a database and comments.",
    difficulty: "advanced",
    points: 200,
    hours: 30,
    skills: ["Next.js", "PostgreSQL", "Authentication", "REST"],
    requirements: [
      "Visitors can read posts, and signed-in users can write them",
      "Stores posts, users and comments in a real database",
      "Lets authors edit and delete only their own posts, checked on the server",
      "Checks all input on the server as well as in the browser",
      "Has a README that explains how to run it, and a live link",
    ],
    stretch: [
      "Add tags and search",
      "Write tests for the permission rules",
    ],
  },
];

export function findProject(slug: string) {
  return PROJECTS.find((p) => p.slug === slug);
}
