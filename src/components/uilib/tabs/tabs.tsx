"use client";

import { Tabs as TabsRoot, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import type { ReactNode } from "react";
import styles from "./tabs.module.css";

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  /** Controlled id of the chosen tab. Pair it with onValueChange. */
  value?: string;
  /** Starting tab when uncontrolled. Defaults to the first tab. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** "pill" sits the tabs in a track with a raised shape behind the chosen one, "underline" draws a bar under it. */
  variant?: "underline" | "pill";
  /** Names the tab list for assistive technology. */
  label: string;
  className?: string;
}

/**
 * A row of tabs with one indicator that glides between them, and panels that slide in from the side you moved toward.
 * Selection, the arrow keys, the measured indicator and the ARIA are UI SDK's Tabs; the look and the motion are ours.
 */
export function Tabs({ tabs, value, defaultValue, onValueChange, variant = "pill", label, className }: TabsProps) {
  return (
    <TabsRoot<string>
      className={[styles.root, styles[variant], className].filter(Boolean).join(" ")}
      value={value}
      defaultValue={defaultValue}
      onValueChange={next => { if (next !== null) onValueChange?.(next); }}
    >
      <TabsList aria-label={label} className={styles.list}>
        {/* One element placed from the chosen tab's measured box, so it glides and resizes instead of swapping. */}
        <TabsIndicator className={styles.mark} aria-hidden="true" />
        {tabs.map(tab => <TabsTab key={tab.id} value={tab.id} disabled={tab.disabled} className={styles.tab}>{tab.label}</TabsTab>)}
      </TabsList>
      <div className={styles.panels}>
        {tabs.map(tab => <TabsPanel key={tab.id} value={tab.id} className={styles.panel}>{tab.content}</TabsPanel>)}
      </div>
    </TabsRoot>
  );
}
