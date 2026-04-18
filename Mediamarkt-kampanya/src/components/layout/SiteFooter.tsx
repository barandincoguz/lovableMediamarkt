import Link from "next/link";
import {
  Facebook,
  Youtube,
  Instagram,
  FileText,
  MessageSquare
} from "lucide-react";

const cols = [
  {
    title: "Service",
    links: [
      "Alle Service-Leistungen",
      "Versandinformationen",
      "MediaMarkt Service",
      "FAQ",
      "Ankaufservice",
      "Entsorgungshinweise (Altgeräte, Batterien, usw.)",
      "Affiliate Partnerprogramm",
      "Newsletter Anmeldung",
      "Geschäftskunden",
      "Aufbau & Ersteinrichtung",
      "Rückgabe/Retoure",
      "30 Tage freiwilliges Rückgaberecht¹²",
      "Sicherheitshinweis zu KOENIC Smoothie Maker",
      "Produktrückruf Philips",
      "Produktrückruf Gorenje",
      "Produktrückruf Hisense",
      "Mietservice",
      "Verträge hier kündigen"
    ]
  },
  {
    title: "Über uns",
    links: [
      "Unternehmen",
      "Kundenzufriedenheit",
      "Jobs & Karriere",
      "Unsere Märkte",
      "Unsere Eigenmarken",
      "Verkaufen auf mediamarkt.de",
      "Retail Media auf mediamarkt.de",
      "Unsere Marken",
      "Presse",
      "Nachhaltigkeit",
      "Schwachstellen-Offenlegungsprogramm",
      "Beschwerdeverfahren für Menschenrechte und Umweltschutz",
      "MediaMarkt Partner"
    ]
  },
  {
    title: "Top Kategorien",
    links: [
      "Waschmaschine",
      "Kühlschrank",
      "Klimageräte",
      "Heizgeräte",
      "E-Scooter",
      "Laptops",
      "Playstation 5",
      "Staubsauger",
      "Fernseher",
      "Gefrierschrank",
      "Tablet",
      "Smartphones",
      "Alle Kategorien",
      "Alle Filterseiten"
    ]
  }
];

export function SiteFooter() {
  return (
    <footer className="bg-secondary mt-12 pt-12 pb-8">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-bold text-lg mb-4">Kontakt</h3>
          <div className="flex items-start gap-3 mb-4">
            <MessageSquare className="h-5 w-5 mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold">Self-Service, Fragen & Antworten</div>
              <Link href="/" className="underline">
                findest du hier
              </Link>
            </div>
          </div>
          <div className="flex items-start gap-3 mb-6">
            <FileText className="h-5 w-5 mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold">Schreib uns</div>
              <Link href="/" className="underline">
                Kontaktformular
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Facebook className="h-5 w-5" />
            <Youtube className="h-5 w-5" />
            <Instagram className="h-5 w-5" />
          </div>
        </div>

        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="font-bold text-lg mb-4">{c.title}</h3>
            <ul className="space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l}>
                  <Link href="/" className="hover:underline">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container mx-auto px-4 mt-12 pt-6 border-t border-border text-xs text-muted-foreground">
        © {new Date().getFullYear()} MediaMarkt Klon — Demo-Zwecke
      </div>
    </footer>
  );
}

export default SiteFooter;
