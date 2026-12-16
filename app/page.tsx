import Games from "./Games";
import games from "./games.json";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:pt-20">
      <header className="mb-6 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Domaindle</h1>
        <p className="mt-3 text-neutral-500">{games.length} daily games, all in one place.</p>
      </header>
      <Games />
    </main>
  );
}
