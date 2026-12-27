"use client";

import { useEffect, useReducer } from "react";

/** The menu comes from the project's own sample data. */
const menu = [["Nasi Goreng", "18.000"], ["Ayam Geprek", "16.000"], ["Es Teh Manis", "5.000"]] as const;

type Message = { id: number; dish: string; copy: number };
type State = { open: boolean; made: number; queue: Message[]; tickets: (Message & { cooking: boolean })[]; last?: Message; says: string };
type Action = { do: "pay"; dish: string } | { do: "again" | "door" | "read" } | { do: "cook"; id: number };

const start: State = { open: true, made: 1, queue: [], tickets: [{ id: 1, dish: "Nasi Goreng", copy: 0, cooking: true }], last: { id: 1, dish: "Nasi Goreng", copy: 0 }, says: "The kitchen’s open. Order something." };
const waiting = (many: number) => many === 1 ? "1 paid order is waiting" : `${many} paid orders are waiting`;

function next(state: State, action: Action): State {
  const { open, made, queue, tickets, last } = state;
  switch (action.do) {
    case "pay": {
      const message = { id: made + 1, dish: action.dish, copy: 0 };
      return { ...state, made: message.id, last: message, queue: [...queue, message], says: open ? "Paid. The message is on its way." : `${waiting(queue.length + 1)}. The cashier doesn’t even notice that the kitchen is closed.` };
    }
    case "again": {
      if (!last) return state;
      const message = { ...last, copy: last.copy + 1 };
      return { ...state, last: message, queue: [...queue, message], says: `The same message for order ${last.id} again. Will they cook it twice?` };
    }
    case "door": return { ...state, open: !open, says: open ? "The kitchen’s closed. Now order something anyway." : queue.length ? "Open again. Everything that waited comes in, in order." : "The kitchen’s open. Order something." };
    case "read": {
      const [message, ...rest] = queue;
      if (!open || !message) return state;
      if (tickets.some(({ id }) => id === message.id)) return { ...state, queue: rest, says: `Order ${message.id} came in twice. The kitchen knows that number, so there’s still one ticket.` };
      return { ...state, queue: rest, tickets: [...tickets, { ...message, cooking: false }].slice(-6), says: rest.length ? state.says : `Order ${message.id} is on the rail.` };
    }
    case "cook": return { ...state, tickets: tickets.map(ticket => ticket.id === action.id ? { ...ticket, cooking: true } : ticket) };
  }
}

/** A canteen with a queue between the till and the kitchen. It keeps the same promises as the real one. */
export function Kitchen() {
  const [{ open, queue, tickets, last, says }, act] = useReducer(next, start);
  useEffect(() => {
    if (!open || !queue.length) return;
    const timer = setTimeout(() => act({ do: "read" }), 1000);
    return () => clearTimeout(timer);
  }, [open, queue]);
  return <div className="kitchen">
    <div className="till">
      <h3>Till</h3>
      <ul>{menu.map(([dish, price]) => <li key={dish}><button type="button" onClick={() => act({ do: "pay", dish })} disabled={queue.length > 5}><span>{dish}</span> <span>{price}</span></button></li>)}</ul>
      <button className="till-again" type="button" onClick={() => act({ do: "again" })} disabled={!last || queue.length > 5}>Send the last one twice</button>
    </div>
    <div className="waiting">
      <h3>Queue <small>{queue.length} waiting</small></h3>
      <ol aria-label="Messages in the queue">{queue.map(message => <li className="slip" key={`${message.id}-${message.copy}`}><b>{message.id}</b>{message.dish}</li>)}</ol>
    </div>
    <div className="pass" data-open={open || undefined}>
      <h3>Kitchen <button type="button" onClick={() => act({ do: "door" })}>{open ? "Close it" : "Open it"}</button></h3>
      <ol aria-label="Tickets in the kitchen">{tickets.map(({ id, dish, cooking }) => <li className="slip" key={id} data-cooking={cooking || undefined}><b>{id}</b>{dish}<button type="button" onClick={() => act({ do: "cook", id })} disabled={cooking || !open}>{cooking ? "cooking" : "cook it"}</button></li>)}</ol>
      <div className="shutter" aria-hidden="true"><span>Tutup<small>closed</small></span></div>
    </div>
    <p className="kitchen-says" role="status">{says}</p>
  </div>;
}
