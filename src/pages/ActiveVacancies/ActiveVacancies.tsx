import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import { fetchVacancies } from '@/app/store/slices/vacancies.slice';
import VacancyCard from '@/widgets/VacancyCard/VacancyCard';
import styles from './ActiveVacancies.module.css';

const ActiveVacancies = () => {
   const vacancies = useSelector((s: TypeRootState) => s.vacancies.items);
   const { id } = useParams();
   const dispatch = useDispatch<TypeDispatch>();

   /** функция сортировки вакансий на основе даты редактирования */
   const sortedVacancies = useMemo(() => {
      return [...vacancies].sort((a, b) => new Date(b.modified_date).getTime() - new Date(a.modified_date).getTime());
   }, [vacancies]);

   useEffect(() => {
      dispatch(fetchVacancies());
   }, [dispatch]);

   return (
      <section className={styles.container}>
         {id ? null : <h1 className={styles.main_title}>Активныe вакансии</h1>}

         <div className={styles.vacancies_container}>
            {id
               ? sortedVacancies.map((v) => v.vacancy_status === 'активная' && v.id === id && <VacancyCard key={v.id} {...v} />)
               : sortedVacancies.map((v) => v.vacancy_status === 'активная' && <VacancyCard key={v.id} {...v} />)}
         </div>

         {id && vacancies.length > 1 && (
            <>
               <h3 className={styles.secondary_title}>Другие вакансии</h3>
               <div className={styles.vacancies_container}>{sortedVacancies.map((v) => v.id !== id && v.vacancy_status === 'активная' && <VacancyCard key={v.id} {...v} />)}</div>
            </>
         )}
      </section>
   );
};

export default ActiveVacancies;
