/** Stands in for each main page until its feature is built. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <title>{`${title} · Comic Tracker`}</title>
      <h1>{title}</h1>
      <p>Coming soon.</p>
    </>
  )
}
