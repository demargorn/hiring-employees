import cn from 'classnames';
import styles from './Popups.module.css';

type TypeSavePopupProps = {
   active: boolean;
   setActive: (arg: boolean) => void;
};

const SavePopup = ({ active, setActive }: TypeSavePopupProps) => {
   return (
      <div className={active ? cn(styles.container, styles.active) : `${styles.container}`} onClick={() => setActive(false)}>
         <div className={active ? cn(styles.content, styles.content_save, styles.active) : cn(styles.content, styles.content_save)} onClick={(e) => e.stopPropagation()}>
            <h3 className={cn(styles.heading, styles.heading_save)}>Сохранено</h3>
         </div>
      </div>
   );
};
export default SavePopup;
