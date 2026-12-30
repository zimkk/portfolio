import React from 'react';

export type AlertType = 'note' | 'tip' | 'important' | 'warning' | 'caution';

/** GitHub-style callout. Tones are coloured in site.css by data-tone. */
export default function AlertBox({ type, children }: { type: AlertType; children: React.ReactNode }) {
  return (
    <aside className="alert" data-tone={type} role="note">
      <strong>{type[0].toUpperCase() + type.slice(1)}</strong>
      {children}
    </aside>
  );
}
