import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router';
import cn from 'classnames';
import { GenericHome } from '@heathmont/moon-icons-tw';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import { fetchVacancies, vacanciesActions } from '@/app/store/slices/vacancies.slice';
import { fetchResponses } from '@/app/store/slices/response.slice';
import { filtersActions } from '@/app/store/slices/filters.slice';
import type { TypeCategory } from '@/app/types/types';
import Header from '@/widgets/Header/Header';
import Vacancy from '@/widgets/Vacancy/Vacancy';
import Footer from '@/widgets/Footer/Footer';
import styles from './Vacancies.module.css';

/** Все вакансии */

const ITEMS_PER_PAGE = 5; /** сколько хотим вакансий на странице */

const Vacancies = () => {
   const isMenuSmall = useSelector((s: TypeRootState) => s.uiSmall.isMenuSmall); /** большой/маленький интерфейс side-бара */
   const vacancies = useSelector((s: TypeRootState) => s.vacancies.items); /** массив вакансий */
   const activeCategory = useSelector((s: TypeRootState) => s.filters.activeCategory); /** активная категория */
   const term = useSelector((s: TypeRootState) => s.filters.term); /** поисковая фраза */
   const currentPage = useSelector((s: TypeRootState) => s.filters.currentPage); /** номер текущей страницы */
   const [checkedStates, setCheckedStates] = useState<Array<boolean>>(() => vacancies.map(() => false)); /** состояние дочерних чекбоксов */
   const parentRef = useRef<HTMLInputElement>(null); /** реф на главный чекбокс */
   const allChecked = checkedStates.every(Boolean); /** все выбраны */
   const someChecked = checkedStates.some(Boolean); /** какие-то выбраны */
   const dispatch = useDispatch<TypeDispatch>();
   const navigate = useNavigate();

   const breadcrumbs = [
      <Link to="/" aria-label="Home" key="Home">
         <GenericHome className="text-moon-24" />
      </Link>,
      <Link to={`/vacancies`} style={{ marginLeft: '8px' }} key="Page 1">
         Найм сотрудников
      </Link>,
      <span key="Current" style={{ marginLeft: '8px' }}>
         Вакансии
      </span>
   ];

   /** функция загрузки вакансий с api */
   const handleFetchVacancies = async () => await dispatch(fetchVacancies());

   /** функция сортировки вакансий на основе даты редактирования */
   const sortedVacancies = useMemo(() => {
      return [...vacancies].sort((a, b) => new Date(b.modified_date).getTime() - new Date(a.modified_date).getTime());
   }, [vacancies]);

   /** функция активации активной категории */
   const handleSetCategory = (category: TypeCategory) => dispatch(filtersActions.setActiveCategory(category));

   /** фильтруем по категории */
   const filteredByCategory = useMemo(() => {
      if (activeCategory === 'Все вакансии') {
         return sortedVacancies;
      }

      const status = {
         Активные: 'активная',
         'На паузе': 'на паузе',
         Закрытые: 'закрыта',
         Черновики: 'черновик'
      }[activeCategory];
      return sortedVacancies.filter((v) => v.vacancy_status === status);
   }, [vacancies, activeCategory]);

   /** применяем поиск к уже отфильтрованному массиву */
   const filteredBySearch = useMemo(() => {
      if (!term || term.trim() === '') {
         return filteredByCategory;
      }

      const query = term.toLowerCase();
      return filteredByCategory.filter((v) => v.title.toLowerCase().includes(query));
   }, [filteredByCategory, term]);

   /** общее количество страниц */
   const totalPages = Math.max(1, Math.ceil(filteredBySearch.length / ITEMS_PER_PAGE));

   /** видимые вакансии на странице */
   const visibleVacancies = useMemo(() => {
      const start = (currentPage - 1) * ITEMS_PER_PAGE;
      return filteredBySearch.slice(start, start + ITEMS_PER_PAGE);
   }, [filteredBySearch, currentPage]);

   /** функция контроля главного чекбокса */
   const handleMainCheckboxChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
      const checked = target.checked;
      setCheckedStates(sortedVacancies.map(() => checked));
   };

   /** функция контроля дочерних чекбоксов */
   const handleVacancyCheckboxChange = (index: number, checked: boolean) => {
      setCheckedStates((prev) => prev.map((val, i) => (i === index ? checked : val)));
   };

   useEffect(() => {
      if (parentRef.current) {
         parentRef.current.indeterminate = !allChecked && someChecked;
      }
   }, [allChecked, someChecked]);

   /** снимаем все чекбоксы при обновлении страницы */
   useEffect(() => {
      if (vacancies.length > 0) {
         setCheckedStates(vacancies.map(() => false));
      }
   }, [vacancies]);

   /** загружаем вакансии с api */
   useEffect(() => {
      handleFetchVacancies();
   }, []);

   /** загружаем отклики с api */
   useEffect(() => {
      dispatch(fetchResponses());
   }, []);

   return (
      <section className={isMenuSmall ? cn(styles.container, styles.container_small) : styles.container}>
         <Header breadcrumbs={breadcrumbs} />

         <div className={styles.text_container}>
            <h1 className={styles.h1}>Вакансии</h1>
            <span className={styles.qty}>{filteredByCategory.length}</span>
         </div>

         <div className={styles.tabs}>
            <ul className={styles.chips}>
               {vacancies.length === 0 ? (
                  <>
                     <li className={cn(styles.chip, styles.chip_active, styles.chip_disable)}>Все вакансии</li>
                     <li className={cn(styles.chip, styles.chip_disable)}>Активные</li>
                     <li className={cn(styles.chip, styles.chip_disable)}>На паузе</li>
                     <li className={cn(styles.chip, styles.chip_disable)}>Закрытые</li>
                     <li className={cn(styles.chip, styles.chip_disable)}>Черновики</li>
                  </>
               ) : (
                  <>
                     <li className={activeCategory === 'Все вакансии' ? cn(styles.chip, styles.chip_active) : styles.chip} onClick={() => handleSetCategory('Все вакансии')}>
                        Все вакансии
                     </li>
                     <li className={activeCategory === 'Активные' ? cn(styles.chip, styles.chip_active) : styles.chip} onClick={() => handleSetCategory('Активные')}>
                        Активные
                     </li>
                     <li className={activeCategory === 'На паузе' ? cn(styles.chip, styles.chip_active) : styles.chip} onClick={() => handleSetCategory('На паузе')}>
                        На паузе
                     </li>
                     <li className={activeCategory === 'Закрытые' ? cn(styles.chip, styles.chip_active) : styles.chip} onClick={() => handleSetCategory('Закрытые')}>
                        Закрытые
                     </li>
                     <li className={activeCategory === 'Черновики' ? cn(styles.chip, styles.chip_active) : styles.chip} onClick={() => handleSetCategory('Черновики')}>
                        Черновики
                     </li>
                  </>
               )}
            </ul>

            <div className={styles.actions}>
               <button
                  className={cn(styles.action, styles.action_add)}
                  title="создать новую вакансию"
                  onClick={() => {
                     navigate(`/vacancies/create`);
                     dispatch(vacanciesActions.resetVacancy());
                  }}
               >
                  Создать вакансию
               </button>
               <button className={cn(styles.action, styles.action_sort)} title="сортировать вакансии"></button>
               <button className={cn(styles.action, styles.action_filter)} title="фильтровать вакансии"></button>
               <button className={cn(styles.action, styles.action_settings)} title="параметры"></button>
            </div>
         </div>

         <div className={styles.main}>
            {vacancies.length > 0 ? (
               <ul className={styles.main_top}>
                  <li className={styles.owner}>
                     <input type="checkbox" className={styles.main_checkbox} checked={allChecked} onChange={handleMainCheckboxChange} />
                     <p className={styles.owner_title}>Вакансия и заказчик</p>
                  </li>
                  <li className={styles.recruter}>Рекрутер</li>
                  <li className={styles.created}>Создана</li>
                  <li className={styles.deadline}>Дедлайн</li>
                  <li className={styles.status}>Статус</li>
                  <li className={styles.responses}>Отклики</li>
               </ul>
            ) : null}

            <div className={styles.vacancies_container}>
               {vacancies.length > 0 ? (
                  visibleVacancies.map((v, i) => <Vacancy key={v.id} {...v} checked={checkedStates[i] ?? false} onChange={(checked) => handleVacancyCheckboxChange(i, checked)} />)
               ) : (
                  <div className={styles.create_vacancy_container}>
                     <img src="/imgs/vacancies/empty.png" alt="в вакансиях пока пусто" className={styles.banner} />
                     <div className={styles.empty_container__description}>
                        <h3 className={styles.empty_container__title}>В Вакансиях пока пусто</h3>
                        <span className={styles.empty_container__text}>Самое время это исправить.</span>
                        <span className={styles.empty_container__text}>
                           Создайте свою первую вакансию, <br />
                           нажав на кнопку ниже
                        </span>
                     </div>
                     <button
                        className={styles.empty_container__btn}
                        onClick={() => {
                           navigate('/vacancies/create');
                           dispatch(vacanciesActions.resetVacancy());
                        }}
                     >
                        Создать вакансию
                     </button>
                  </div>
               )}
            </div>
         </div>

         {filteredBySearch.length > ITEMS_PER_PAGE && <Footer totalPages={totalPages} currentPage={currentPage} />}
      </section>
   );
};

export default Vacancies;
