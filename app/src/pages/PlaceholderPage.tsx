type PlaceholderPageProps = {
  title: string;
};

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="bg-surface border border-border rounded-2xl p-8 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-muted text-sm mt-2">
        This page is under development.
      </p>
    </section>
  );
}
