import { useDispatch, useSelector } from 'react-redux';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import { vacanciesActions } from '@/app/store/slices/vacancies.slice';
import styles from './Sections.module.css';

/** Создание новой вакансии. Организационная информация */

const OrganizationalInfo = () => {
   const { vacancy } = useSelector((state: TypeRootState) => state.vacancies);
   const dispatch = useDispatch<TypeDispatch>();

   return (
      <article className={styles.container}>
         <h2 className={styles.heading}>Организационная информация</h2>
         <p className={styles.description}>Эта информация только для внутреннего пользования. Она не будет опубликована на витрине вакансий</p>

         <div className={styles.input_container}>
            <div className={styles.date}>
               <label htmlFor="opened_date" className={styles.input_label}>
                  Дата открытия вакансии
               </label>
               <input
                  id="opened_date"
                  type="date"
                  min="2000-01-01"
                  max="2100-12-31"
                  name="opened_date"
                  value={vacancy.opened_date}
                  placeholder="дд.мм.гггг"
                  className={styles.input_text}
                  onChange={({ target }) => {
                     const val = target.value;
                     const year = Number(val.split('-')[0]);

                     if (year < 2000 || year > 2100) {
                        return;
                     }

                     dispatch(vacanciesActions.updateField({ field: 'opened_date', value: val }));
                  }}
               />
            </div>
            <div className={styles.date}>
               <label htmlFor="deadline_date" className={styles.input_label}>
                  Дата закрытия вакансии
               </label>
               <input
                  id="deadline_date"
                  type="date"
                  min="2000-01-01"
                  max="2100-12-31"
                  name="deadline_date"
                  value={vacancy.deadline_date}
                  placeholder="дд.мм.гггг"
                  className={styles.input_text}
                  onChange={({ target }) => {
                     const val = target.value;
                     const year = Number(val.split('-')[0]);

                     if (year < 2000 || year > 2100) {
                        return;
                     }

                     dispatch(vacanciesActions.updateField({ field: 'deadline_date', value: val }));
                  }}
               />
            </div>
         </div>

         <div className={styles.input_container}>
            <div className={styles.budget}>
               <label htmlFor="budget_to" className={styles.input_label}>
                  Бюджет на вакансию (до)
               </label>
               <input
                  id="budget_to"
                  type="text"
                  name="budget_to"
                  value={vacancy.budget_to}
                  placeholder="0"
                  className={styles.input_text}
                  onChange={({ target }) => {
                     let val = target.value;
                     val = val.replace(/\D/g, '');

                     if (val.length > 1 && val.startsWith('0')) {
                        val = val.replace(/^0+/, '');
                     }

                     dispatch(vacanciesActions.updateField({ field: 'budget_to', value: !val ? '0' : String(val) }));
                  }}
               />
            </div>
            <div className={styles.currency}>
               <label htmlFor="currency" className={styles.input_label}>
                  Валюта
               </label>
               <select
                  id="currency"
                  name="currency"
                  value={vacancy.currency}
                  className={styles.select_status}
                  onChange={({ target }) => dispatch(vacanciesActions.updateField({ field: 'currency', value: target.value }))}
               >
                  <option value="₽">₽</option>
                  <option value="$">$</option>
                  <option value="€">€</option>
               </select>
            </div>
         </div>

         <div className={styles.responsible}>
            <label htmlFor="responsible" className={styles.input_label}>
               Ответственный
            </label>
            <select
               id="responsible"
               name="responsible"
               className={styles.select_status}
               onChange={({ target }) => dispatch(vacanciesActions.updateField({ field: 'responsible', value: target.value }))}
            >
               <option value="" defaultChecked hidden>
                  Выберите
               </option>
            </select>
         </div>
      </article>
   );
};

export default OrganizationalInfo;
