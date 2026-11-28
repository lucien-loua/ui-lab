function PaneToolbar({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b px-3">
      <h2 className="truncate font-mono text-xs text-muted-foreground">{title}</h2>
      <div className="flex shrink-0 gap-1">{children}</div>
    </div>
  );
}

export { PaneToolbar };
