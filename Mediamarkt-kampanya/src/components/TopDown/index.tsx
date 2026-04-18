import styles from "./styles.module.scss";

const Top: React.FunctionComponent = (props) => {
  return (
    <div className={styles.top}>
      <ul className={styles.top__container}>
        <li>Outlet-Aktion läuft</li>
        <li>KOSTENLOSER VERSAND ab 49€*</li>
        <li>0% Finanzierung</li>
      </ul>
    </div>
  );
};

export default Top;
