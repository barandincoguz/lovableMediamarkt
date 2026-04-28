import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-mm-page min-h-screen flex items-center justify-center px-4 py-10">
      <div className="bg-card border border-mm-border rounded-2xl shadow-lg max-w-xl w-full p-8 sm:p-10">
        <span className="block text-xs font-bold uppercase tracking-[0.12em] text-mm-red mb-2">
          404
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-mm-text mb-2 leading-tight">
          Diese Seite wurde nicht gefunden.
        </h1>
        <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
          Der aufgerufene Inhalt ist nicht verfügbar oder wurde verschoben.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center bg-mm-red text-white hover:bg-mm-red-hover rounded-full px-6 h-11 text-sm font-medium transition-colors"
          >
            Zur Startseite
          </Link>
        </div>
      </div>
    </div>
  );
}
