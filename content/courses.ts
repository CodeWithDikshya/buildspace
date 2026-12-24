import type { Difficulty } from "@/lib/types";

// Starter courses, loaded with `npm run db:seed`. Lessons are plain text:
// a blank line starts a paragraph, ``` fences hold code and `ticks` mark
// inline code.

export interface StarterCourse {
  title: string;
  description: string;
  difficulty: Difficulty;
  duration: number;
  points: number;
  lessons: { title: string; content: string }[];
}

export const STARTER_COURSES: StarterCourse[] = [
  {
    title: "Web Foundations: HTML & CSS",
    description:
      "Structure a page, style it and make it work on a phone. Start here if you're new.",
    difficulty: "beginner",
    duration: 60,
    points: 100,
    lessons: [
      {
        title: "How a web page works",
        content: `A browser asks a server for a page and gets back text files. HTML describes what is on the page, CSS describes how it looks and JavaScript describes what it does.

HTML is made of elements. Most have an opening tag, some content and a closing tag.

\`\`\`html
<h1>Momo recipes</h1>
<p>Everything starts with the dough.</p>
\`\`\`

The browser turns those elements into a tree called the DOM. An element inside another one is its child, and both CSS and JavaScript use that tree to find things.

Try it: create a file called \`index.html\`, paste in the code above and open it in your browser. Then right-click the heading and choose Inspect to see the tree.`,
      },
      {
        title: "Semantic HTML",
        content: `You could build a whole page from \`div\` elements, but the browser wouldn't know what any of them mean. Semantic tags say what a part of the page is for.

\`\`\`html
<header>
  <nav><a href="/">Home</a></nav>
</header>
<main>
  <article>
    <h1>Jhol momo</h1>
    <p>Serve hot, with plenty of achar.</p>
  </article>
</main>
<footer>Made in Kathmandu</footer>
\`\`\`

Screen readers use these tags to jump around a page, and search engines use them to understand it. Use one \`h1\` per page, and don't skip heading levels to get a smaller font. That's a job for CSS.

Try it: rewrite a page you've made so that it has a \`header\`, a \`main\` and a \`footer\`.`,
      },
      {
        title: "The box model",
        content: `Every element is a box. From the inside out it has content, padding, a border and a margin. Padding is space inside the border, and margin is space outside it.

\`\`\`css
* {
  box-sizing: border-box;
}

.card {
  width: 300px;
  padding: 24px;
  border: 1px solid #ddd;
  margin-bottom: 16px;
}
\`\`\`

By default, \`width\` covers only the content, so padding makes the box wider than you asked for. With \`border-box\`, the card above is exactly 300 pixels wide, padding and border included.

Try it: remove the \`box-sizing\` rule, look at the card's size in the inspector, then put it back.`,
      },
      {
        title: "Layout with flexbox",
        content: `Flexbox lines up items in a row or a column. You set it on the parent, and the children follow.

\`\`\`css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
\`\`\`

\`justify-content\` works along the main direction, which is left to right in a row. \`align-items\` works across it. If you set \`flex-direction: column\`, the two swap.

Add \`flex-wrap: wrap\` when items should move to a new line instead of shrinking.

Try it: build a navigation bar with a logo on the left and three links on the right.`,
      },
      {
        title: "Responsive design",
        content: `Many visitors will open your page on a phone, so write the phone version first and add to it for wider screens.

\`\`\`css
.cards {
  display: grid;
  gap: 16px;
}

@media (min-width: 700px) {
  .cards {
    grid-template-columns: repeat(3, 1fr);
  }
}
\`\`\`

The cards stack on a phone and sit three across from 700 pixels. Your page also needs this line in its \`head\`, or phones will pretend to be wide screens:

\`\`\`html
<meta name="viewport" content="width=device-width, initial-scale=1" />
\`\`\`

Try it: open the inspector's device toolbar and check your page at 360 pixels wide. Then start the Personal Portfolio project.`,
      },
    ],
  },
  {
    title: "JavaScript Essentials",
    description:
      "Values, functions, arrays, events and live data: the parts of JavaScript you'll use daily.",
    difficulty: "beginner",
    duration: 75,
    points: 150,
    lessons: [
      {
        title: "Variables and values",
        content: `Use \`const\` for a value you won't reassign, and \`let\` for one you will. You can leave \`var\` to older code.

\`\`\`js
const city = "Pokhara";
let visitors = 120;
visitors = visitors + 1;

console.log(\`\${city} had \${visitors} visitors\`);
\`\`\`

The text in backticks is a template literal. Anything inside \`\${ }\` is worked out first and dropped into the text.

Compare values with \`===\`, not \`==\`. The double version converts types first, so \`"5" == 5\` is true, which hides bugs.

Try it: store a price and a quantity, then print the total in one sentence.`,
      },
      {
        title: "Functions",
        content: `A function is a piece of work with a name. It takes inputs and returns a result.

\`\`\`js
function shareOfBill(bill, people, tipPercent = 10) {
  const total = bill * (1 + tipPercent / 100);
  return total / people;
}

shareOfBill(2000, 4);     // 550
shareOfBill(2000, 4, 0);  // 500
\`\`\`

\`tipPercent = 10\` is a default, used when the caller leaves it out. Short functions are often written as arrows:

\`\`\`js
const double = (n) => n * 2;
\`\`\`

Keep each function to one job. If its name needs the word "and", it may be two functions.

Try it: what should \`shareOfBill\` do when \`people\` is 0? Decide, then write it.`,
      },
      {
        title: "Working with arrays",
        content: `Most apps are lists of things. These three methods do a lot of the work, and none of them changes the original array.

\`\`\`js
const expenses = [
  { name: "Bus", amount: 40 },
  { name: "Lunch", amount: 250 },
  { name: "Books", amount: 900 },
];

const names = expenses.map((e) => e.name);
const large = expenses.filter((e) => e.amount > 100);
const total = expenses.reduce((sum, e) => sum + e.amount, 0);
\`\`\`

\`map\` turns each item into something else, \`filter\` keeps some of them and \`reduce\` boils the list down to one value. The \`0\` at the end is the starting total.

Try it: print the name of every expense over 100, using \`filter\` and then \`map\`.`,
      },
      {
        title: "Events and the page",
        content: `JavaScript can find an element, listen for something to happen and change the page.

\`\`\`js
const button = document.querySelector("#add");
const output = document.querySelector("#count");
let count = 0;

button.addEventListener("click", () => {
  count = count + 1;
  output.textContent = count;
});
\`\`\`

Use \`textContent\` for anything a user typed. \`innerHTML\` runs it as HTML, which lets an attacker put their own code on your page.

For forms, listen for \`submit\` on the form instead of \`click\` on the button, so the Enter key works too. Call \`event.preventDefault()\` to stop the page from reloading.

Try it: add a second button that takes one away but never goes below zero.`,
      },
      {
        title: "Fetching data",
        content: `\`fetch\` asks a server for data. The answer takes time, so you \`await\` it inside an \`async\` function.

\`\`\`js
async function getWeather(latitude, longitude) {
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    \`?latitude=\${latitude}&longitude=\${longitude}\` +
    "&current=temperature_2m";

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not load the weather");
  }
  const data = await response.json();
  return data.current.temperature_2m;
}
\`\`\`

\`fetch\` only fails by itself when the network does. A 404 or 500 still counts as an answer, so check \`response.ok\`.

Wrap the call in \`try\` and \`catch\`, and show people a message when it fails.

Try it: call \`getWeather(27.7, 85.3)\` for Kathmandu. Then start the Weather Dashboard project.`,
      },
    ],
  },
  {
    title: "React Fundamentals",
    description:
      "Components, props, state, effects and forms, using the same patterns as real apps.",
    difficulty: "intermediate",
    duration: 90,
    points: 200,
    lessons: [
      {
        title: "Components and props",
        content: `A React component is a function that returns what should be on the screen. Props are its inputs.

\`\`\`jsx
function RoomCard({ number, price, available }) {
  return (
    <article>
      <h2>Room {number}</h2>
      <p>Rs. {price} a night</p>
      {available ? <button>Book</button> : <p>Booked</p>}
    </article>
  );
}

<RoomCard number={101} price={2500} available={true} />
\`\`\`

The syntax that looks like HTML is JSX. Curly braces let you put any JavaScript value inside it.

A component must never change its own props. Data flows down from the parent.

Try it: render three rooms with different props.`,
      },
      {
        title: "State",
        content: `Props come from outside. State is what a component remembers by itself. When state changes, React draws the component again.

\`\`\`jsx
import { useState } from "react";

function GuestCounter({ max }) {
  const [guests, setGuests] = useState(1);

  return (
    <div>
      <button
        onClick={() => setGuests((g) => g - 1)}
        disabled={guests === 1}
      >
        Remove
      </button>
      <span>{guests}</span>
      <button
        onClick={() => setGuests((g) => g + 1)}
        disabled={guests === max}
      >
        Add
      </button>
    </div>
  );
}
\`\`\`

Passing a function to \`setGuests\` gives you the latest value, even when several updates happen together.

Don't store what you can calculate. A total price is \`guests * price\`, not a second piece of state.

Try it: show the total price below the buttons.`,
      },
      {
        title: "Lists and keys",
        content: `To show a list, \`map\` over an array and return an element for each item.

\`\`\`jsx
function ExpenseList({ expenses }) {
  if (expenses.length === 0) {
    return <p>No expenses yet. Add your first one.</p>;
  }

  return (
    <ul>
      {expenses.map((expense) => (
        <li key={expense.id}>
          {expense.name}: Rs. {expense.amount}
        </li>
      ))}
    </ul>
  );
}
\`\`\`

React uses \`key\` to tell which item is which between renders. Use a stable id. If you use the array index and then delete the first item, what someone typed can jump to the wrong row.

Always design the empty list too. It's the first thing a new user sees.

Try it: add a delete button that uses \`filter\` to remove one expense from state.`,
      },
      {
        title: "Forms",
        content: `In a controlled input, state holds the text. The input shows it, and every keystroke updates it.

\`\`\`jsx
function AddExpense({ onAdd }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Enter a name");
      return;
    }
    onAdd(name.trim());
    setName("");
    setError("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="name">Name</label>
      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      <button>Add</button>
    </form>
  );
}
\`\`\`

Checks in the browser help the user, but anyone can skip them. If there's a server, it has to check again.

Try it: add an amount field that only accepts numbers above zero.`,
      },
      {
        title: "Effects and loading data",
        content: `An effect connects a component to something outside React, such as a timer or a server.

\`\`\`jsx
useEffect(() => {
  let ignore = false;

  async function load() {
    const response = await fetch(\`/api/rooms/\${id}\`);
    const data = await response.json();
    if (!ignore) setRoom(data);
  }

  load();
  return () => {
    ignore = true;
  };
}, [id]);
\`\`\`

The array at the end lists what the effect depends on, so this one runs again when \`id\` changes. The function it returns is the cleanup. Here it stops a slow old answer from replacing a newer one.

In bigger apps a library such as TanStack Query does this for you, with caching and retries. BuildSpace uses it.

Try it: add loading and error states to this example. Then start the Expense Tracker project.`,
      },
    ],
  },
];
