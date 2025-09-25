import cn from 'classnames';
import styles from '@/widgets/Popups/Popups.module.css';

type TypeResponseSentProps = {
   query: string;
   color: string;
   active: boolean;
   setActive: (arg: boolean) => void;
   setClicked: (arg: boolean) => void;
};

const ResponseSent = ({ query, color, active, setActive, setClicked }: TypeResponseSentProps) => {
   return (
      <div
         className={active ? cn(styles.container, styles.active) : `${styles.container}`}
         onClick={() => {
            setActive(false);
            setClicked(false);
         }}
      >
         <div className={active ? cn(styles.content, styles.active) : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.heading}>Отклик на вакансию</h3>
            <button
               className={styles.btn_cross}
               onClick={() => {
                  setActive(false);
                  setClicked(false);
               }}
            ></button>
            <hr />
            <h3 className={styles.left_column__title} style={{ color: color }}>
               {query}
            </h3>
         </div>
      </div>
   );
};

export default ResponseSent;
