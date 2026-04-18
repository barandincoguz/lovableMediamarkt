import Link from "next/link";
import styles from "./styles.module.scss";

const Footer: React.FunctionComponent = (props) => {
  const date = new Date(Date.now()).getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={styles.footer__grid}>
        {footerData.map((text) => (
          <div key={text.id}>
            <div className={styles.footer__conatiner}>
              <p className={styles.footer__title}>{text.title}</p>
              <ul>
                {text.details.map((details) => (
                  <li key={`${text.id}-${details}`}>
                    <Link href="#">{details}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <div className={styles.footer__group}>
        <p className={styles.footer__group__copyright}>
          &#64;<Link href="#">{date}, MediaMarkt Luxembourg</Link>
        </p>
      </div>
    </footer>
  );
};

const footerData = [
  {
    id: "1",
    title: "Kontakt",
    details: ["Häufige Fragen", "Kontakt aufnehmen"],
  },
  {
    id: "2",
    title: "Beliebte Kategorien",
    details: [
      "Laptops",
      "Smartwatches",
      "Tablettes",
      "Apple iPad",
      "PS5 Spiele",
      "Kaffeemaschinen",
      "Küchenzubehör",
      "Nintendo Switch",
    ],
  },
  {
    id: "3",
    title: "Service",
    details: [
      "Alle Services",
      "Lieferinformationen",
      "After-Sales-Service",
      "Rückgabe und Umtausch",
      "Nachhaltigkeit",
      "Alle Marken",
    ],
  },
  {
    id: "4",
    title: "Über MediaMarkt",
    details: [
      "Über uns",
      "Unsere Märkte",
      "Business Solutions",
      "Allgemeine Geschäftsbedingungen",
      "Datenschutz",
      "Cookies",
      "Rechtliche Hinweise",
      "Cookie-Einstellungen",
    ],
  },
];

export default Footer;
