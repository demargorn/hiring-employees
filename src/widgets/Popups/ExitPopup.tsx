import { forwardRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router';
import cn from 'classnames';
import axios from 'axios';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import { vacanciesActions } from '@/app/store/slices/vacancies.slice';
import styles from './Popups.module.css';

type TypeExitPopupProps = {
   active: boolean;
   setActive: (arg: boolean) => void;
};

const ExitPopup = forwardRef<HTMLDivElement, TypeExitPopupProps>(({ active, setActive }, ref) => {
   const { vacancy } = useSelector((state: TypeRootState) => state.vacancies);
   const dispatch = useDispatch<TypeDispatch>();
   const navigate = useNavigate();
   const { id } = useParams();

   /** конфиг для axios */
   const config = {
      headers: {
         'Content-Type': 'application/json',
         'Project-ID': import.meta.env.VITE_PROJECT_ID,
         Authorization: `Bearer ${localStorage.getItem('accessToken')}`
      }
   };

   /** функция обновления вакансии в сервисе */
   const handleUpdateVacancy = async (id: string) => {
      const formData = JSON.stringify({ data: vacancy });

      try {
         await axios.patch(`${import.meta.env.VITE_API_VACANCY_URL}/${id}`, formData, config);
      } catch (error) {
         if (error) {
            console.log(error);
         }
      }
   };

   /** сохранить при выходе */
   const handleSaveVacancy = () => {
      handleUpdateVacancy(id!);
      navigate('/vacancies');
   };

   /** выход без сохранения */
   const handleExitWithoutChanges = () => {
      setActive(false);
      dispatch(vacanciesActions.resetVacancy());
      navigate('/vacancies');
   };

   return (
      <div ref={ref} className={active ? cn(styles.container, styles.active) : `${styles.container}`} onClick={() => setActive(false)}>
         <div className={active ? cn(styles.content, styles.active) : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.heading}>Подтверждение</h3>
            <button className={styles.btn_cross} onClick={() => setActive(false)}></button>
            <hr />
            <p className={styles.text}>Вы уверены, что хотите выйти? Внесенные данные не сохранятся</p>
            <div className={styles.btn_container}>
               <button className={styles.btn_cancel} onClick={handleExitWithoutChanges}>
                  Выйти без сохранения
               </button>
               <button className={styles.btn_exit} onClick={handleSaveVacancy}>
                  Сохранить черновик и выйти
               </button>
            </div>
         </div>
      </div>
   );
});

export default ExitPopup;
