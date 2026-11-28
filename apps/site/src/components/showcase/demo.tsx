function Demo({ name, children }: { name: string; children: React.ReactNode }) {
  const id = name.toLowerCase().replaceAll(" ", "-");
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-4 flex-col gap-3">
      <h2 id={`${id}-title`} className="text-sm font-medium">
        {name}
      </h2>
      <div className="flex min-h-40 flex-col items-center justify-center gap-4 rounded-xl border p-6">
        {children}
      </div>
    </section>
  );
}

export { Demo };
