"use client";

import { createElement } from "react";
import {
  Accordion as AccordionRoot, AccordionHeader, AccordionItem as AccordionRow, AccordionPanel, AccordionTrigger,
} from "@ui-sdk/react/accordion";
import type { ReactNode } from "react";
import styles from "./accordion.module.css";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** "single" keeps one panel open at a time, "multiple" lets any number stay open. */
  type?: "single" | "multiple";
  /** Controlled ids of the open items. In single type it holds one id at most. Pair it with onValueChange. */
  value?: string[];
  /** Ids open at the start when uncontrolled. */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** In single type, lets the open item be closed again so nothing is open. */
  collapsible?: boolean;
  /** Heading level of the headers, so they fit the outline of the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

const chevron = (
  <svg className={styles.chevron} viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor"
    strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 6l4 4 4-4" />
  </svg>
);

/**
 * A stack of headers that each open a panel of content below them.
 * Which panels are open, the keyboard and the ARIA are UI SDK's Accordion; the look and the motion are ours.
 */
export function Accordion({
  items, type = "single", value, defaultValue, onValueChange, collapsible = false, headingLevel = 3, className,
}: AccordionProps) {
  return (
    <AccordionRoot<string>
      className={[styles.root, className].filter(Boolean).join(" ")}
      multiple={type === "multiple"}
      collapsible={collapsible}
      value={value && type === "single" ? value.slice(0, 1) : value}
      defaultValue={defaultValue && type === "single" ? defaultValue.slice(0, 1) : defaultValue}
      onValueChange={next => onValueChange?.(next)}
    >
      {items.map(item => (
        <AccordionRow key={item.id} value={item.id} disabled={item.disabled} className={styles.item}>
          <AccordionHeader render={createElement(`h${headingLevel}`)} className={styles.heading}>
            <AccordionTrigger className={styles.header}>
              <span className={styles.title}>{item.title}</span>
              {chevron}
            </AccordionTrigger>
          </AccordionHeader>
          {/* The row goes from 0fr to 1fr, so the height animates to the real content height with no measuring. */}
          <AccordionPanel className={styles.panel}>
            <div className={styles.clip}>
              <div className={styles.content}>{item.content}</div>
            </div>
          </AccordionPanel>
        </AccordionRow>
      ))}
    </AccordionRoot>
  );
}
