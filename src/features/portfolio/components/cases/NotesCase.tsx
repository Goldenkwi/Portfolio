"use client";

import { useId, useState } from "react";

/** Seven notes made up for this page. */
const notes = [
  ["auth.md", "Keep the login token in an HttpOnly cookie, away from scripts."],
  ["auth.md", "People stay signed in for a week, then the session ends."],
  ["laptop.md", "Port 3000 is taken again. The preview runs on 3001."],
  ["git.md", "Run git stash pop before you panic. The work is probably still there."],
  ["database.md", "Add an index on created_at. The list was slow without it."],
  ["bike.md", "Oil the chain every 500 km. Check the tyres before a long ride."],
  ["ideas.md", "Show the receipt as a strip of paper that prints itself."],
] as const;

/** Which notes mean the same as the question, best first. Marked by hand: the real model is too big for a web page. */
const questions: [question: string, meaning: number[]][] = [
  ["Where did my lost changes go?", [3]],
  ["How soon do I get kicked out?", [1, 0]],
  ["Which fix made my list fast?", [4]],
];

const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}_]+/gu) ?? [];
const pages = notes.map(([, text]) => words(text)), usual = pages.reduce((sum, page) => sum + page.length, 0) / pages.length;

/** The same ranking SQLite uses (BM25): rare words count more, and any one of the words is enough. */
function byWord(question: string) {
  const asked = [...new Set(words(question))];
  return pages.map((page, id) => ({ id, score: asked.reduce((sum, word) => {
    const holds = pages.filter(other => other.includes(word)).length, times = page.filter(other => other === word).length;
    return sum + Math.max(1e-6, Math.log((pages.length - holds + .5) / (holds + .5))) * times * 2.2 / (times + 1.2 * (.25 + .75 * page.length / usual));
  }, 0) })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).map(({ id }) => id);
}

/** Two searches over the same notes, merged the way the server does it. */
export function NotesCase() {
  const [question, setQuestion] = useState(questions[0][0]);
  const [broken, setBroken] = useState(false);
  const field = useId();
  const exact = byWord(question), known = questions.find(([text]) => text === question)?.[1], meaning = broken ? [] : known ?? [];
  // Reciprocal rank fusion with k = 60: a note that both searches put near the top wins.
  const found = notes.map((_, id) => ({ id, word: exact.indexOf(id), mean: meaning.indexOf(id) }))
    .map(hit => ({ ...hit, score: (hit.word < 0 ? 0 : 1 / (61 + hit.word)) + (hit.mean < 0 ? 0 : 1 / (61 + hit.mean)) }))
    .filter(hit => hit.score > 0).sort((a, b) => b.score - a.score || Number(b.mean >= 0) - Number(a.mean >= 0)).slice(0, 3);
  return <>
    <section className="find" data-tone="white" aria-labelledby="find">
      <div className="find-ask">
        <h2 id="find">Ask it something I didn’t write down in those words.</h2>
        <div className="find-questions">{questions.map(([text]) => <button type="button" key={text} aria-pressed={text === question} onClick={() => setQuestion(text)}>{text}</button>)}</div>
        <label htmlFor={field}>Or type your own (word search only)</label>
        <input id={field} type="search" value={question} onChange={event => setQuestion(event.target.value)} autoComplete="off" />
        <label className="find-break"><input type="checkbox" checked={broken} onChange={event => setBroken(event.target.checked)} /> Break the search by meaning</label>
        <p className="find-state" role="status">{broken ? found.length ? "The meaning model won’t load. Word search still answers, instead of an error." : "The meaning model won’t load. Word search still runs, but this question shares no word with any note." : known ? exact.length ? "Both searches answered." : "Word search found nothing. Search by meaning did." : "Your own words only go through word search here. The real model is too big for a web page."}</p>
      </div>
      <ol className="find-notes" aria-label="Notes that were found">
        {found.map(({ id, word, mean, score }) => <li key={id}>
          <span className="find-file">{notes[id][0]}</span>
          <p>{notes[id][1]}</p>
          <p className="find-why">{word >= 0 && <span>by word, no. {word + 1}</span>}{mean >= 0 && <span data-mean="">by meaning, no. {mean + 1}</span>}<b>score {score.toFixed(4)}</b></p>
        </li>)}
        {!found.length && <li className="find-none"><p>Nothing. None of the seven notes uses a word from that question.</p></li>}
      </ol>
      <p className="find-small">The best three out of seven made-up notes. Word search and the merging run right here, with the same formula as the server. The matches by meaning are marked by hand. Each search gives a note 1 ÷ (60 + its place), and the score is the sum.</p>
    </section>
    <section className="memory" data-tone="board" aria-labelledby="memory">
      <h2 id="memory">A memory that’s wrong is worse than no memory.</h2>
      <p>You can check a search result. You can’t easily check a fact an assistant saved by itself, months ago. So notes and memories live in separate stores, and nothing becomes a memory until I say so.</p>
      <ol aria-label="The life of a memory">
        <li><b>Proposed</b> by the assistant, with the reason.</li>
        <li><b>Confirmed or rejected</b> by me. The assistant shows me the list and passes on what I said.</li>
        <li><b>Replaced</b> when it changes. The old one stays in the history.</li>
      </ol>
      <p>A sentence inside a note can also lie. Whatever the search brings back is marked as untrusted, so it can inform the assistant but never give it orders.</p>
    </section>
  </>;
}
