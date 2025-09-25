import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router';
import axios from 'axios';
import cn from 'classnames';
import { GenericHome } from '@heathmont/moon-icons-tw';
import { fetchVacancies, vacanciesActions } from '@/app/store/slices/vacancies.slice';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import type { EditPageInfo, IVacancy } from '@/app/types/types';
import { areVacanciesEqual } from '@/shared/utilities/utils';
import { editingConfig } from '@/widgets/SelectSidebar/config';
import Header from '@/widgets/Header/Header';
import SelectSidebar from '@/widgets/SelectSidebar/SelectSidebar';
import ExitPopup from '@/widgets/Popups/ExitPopup';
import SavePopup from '@/widgets/Popups/SavePopup';
import styles from './CreateNewVacancy.module.css';

const CreateNewVacancy = () => {
   const { vacancy, cacheVacancy } = useSelector((state: TypeRootState) => state.vacancies); /** вакансия и кэш-вакансия */
   const isMenuSmall = useSelector((s: TypeRootState) => s.uiSmall.isMenuSmall); /** большой/маленький интерфейс side-бара */
   const { mode, id } = useParams();
   const [editPage, setEditPage] = useState<string>(editingConfig[0].section);
   const [pageInfo, setPageInfo] = useState<EditPageInfo>();
   const [clicked, setClicked] = useState<boolean>(true); /** нажата ли кнопка Сохранить */
   const [exitActive, setExitActive] = useState<boolean>(false); /** управление открытием exit-поп-апа */
   const [saveActive, setSaveActive] = useState<boolean>(true); /** управление открытием save-поп-апа */
   const windowRef = useRef<HTMLDivElement>(null); /** реф на окно основного контента  */
   const popupRef = useRef<HTMLDivElement>(null); /** реф на поп-ап */
   const navigate = useNavigate();
   const dispatch = useDispatch<TypeDispatch>();

   const isChanged = !areVacanciesEqual(vacancy, cacheVacancy);

   /** конфиг для axios */
   const config = {
      headers: {
         'Content-Type': 'application/json',
         'Project-ID': import.meta.env.VITE_PROJECT_ID,
         Authorization: `Bearer ${localStorage.getItem('accessToken')}`
      }
   };

   const breadcrumbs = [
      <Link to="/" aria-label="Home" key="Home">
         <GenericHome className="text-moon-24" />
      </Link>,
      <span style={{ marginLeft: '8px' }} key="Page 1">
         ...
      </span>,
      <Link to={`/vacancies`} style={{ marginLeft: '8px' }} key="Page 2">
         Вакансии
      </Link>,
      <span key="Current" style={{ marginLeft: '8px' }}>
         {mode === 'create' ? 'Создание новой вакансии' : 'Редактирование вакансии'}
      </span>
   ];

   /** отправка новой вакансии в реестр */
   const handleSubmitVacancy = async () => {
      const formData = JSON.stringify(vacancy);

      try {
         await axios.post(`${import.meta.env.VITE_API_VACANCIES_URL}/vacancy/`, formData, config);
      } catch (error) {
         console.error(error);
      }
   };

   /** функция обновления вакансии в сервисе */
   const handleUpdateVacancy = async (id: string) => {
      const formData = JSON.stringify({ data: vacancy });

      try {
         await axios.patch<IVacancy>(`${import.meta.env.VITE_API_VACANCIES_URL}/vacancy/${id}`, formData, config);
      } catch (error) {
         if (error) {
            console.error(error);
         }
      }
   };

   /** функция сохранения вакансии */
   const handleSaveVacancy = () => {
      setClicked(!clicked);
      dispatch(vacanciesActions.setCacheVacancy(vacancy));
      dispatch(vacanciesActions.updateVacancyInList(vacancy));

      if (mode === 'create') {
         handleSubmitVacancy();
      } else {
         handleUpdateVacancy(id!);
      }

      dispatch(fetchVacancies());
      setTimeout(() => navigate('/vacancies'), 1000);
   };

   /** функция вызова нового компонента */
   function callComponent(): ReactNode {
      if (!pageInfo) {
         return;
      }

      return pageInfo.info.page({ ...editingConfig });
   }

   const handleSubmitForm = () => {
      dispatch(vacanciesActions.setVacancy(vacancy));
      dispatch(vacanciesActions.resetVacancy());
   };

   /** показываем попап ExitPopup при клике вне окна */
   const handleClickOutside = useCallback(({ target }: MouseEvent) => {
      if (windowRef.current && !windowRef.current.contains(target as Node)) {
         setExitActive(true);
      }
   }, []);

   useEffect(() => {
      const currentInfo = editingConfig.find((item) => item.section === editPage);
      if (!currentInfo) {
         return;
      }
      setPageInfo(currentInfo);
   }, [editPage]);

   useEffect(() => {
      window.addEventListener('mousedown', handleClickOutside);

      return () => {
         window.removeEventListener('mousedown', handleClickOutside);
      };
   }, [handleClickOutside]);

   return (
      <section ref={windowRef} className={isMenuSmall ? cn(styles.container, styles.container_small) : styles.container}>
         {!clicked && <SavePopup active={saveActive} setActive={setSaveActive} />}
         {isChanged && exitActive && <ExitPopup ref={popupRef} active={exitActive} setActive={setExitActive} />}

         <Header breadcrumbs={breadcrumbs} />

         <div className={styles.text_container}>
            <div className={styles.btn_title_container}>
               <button type="button" className={styles.btn_back} onClick={() => navigate(-1)}>
                  <img src="/imgs/vacancies/chevron-left.svg" alt="previous page" className={styles.btn_img} />
               </button>
               <h1 className={styles.h1}>{mode === 'create' ? 'Создание новой вакансии' : 'Редактирование вакансии'}</h1>
            </div>

            <button className={!isChanged ? cn(styles.header_btn_clicked, styles.header_btn_save) : styles.header_btn_save} onClick={handleSaveVacancy}>
               {isChanged ? (vacancy.vacancy_status === 'активная' ? 'Сохранить и опубликовать' : 'Сохранить') : 'Изменения сохранены'}
            </button>
         </div>

         <main className={styles.main}>
            <div className={styles.selectSidebar_container}>
               <SelectSidebar page={editPage} setPage={setEditPage} />

               <form action="" className={styles.form} onSubmit={handleSubmitForm}>
                  {callComponent()}
               </form>
            </div>

            <div className={styles.btn_container}>
               <button className={!pageInfo?.info.prevLink ? `${styles.btn_display_none}` : `${styles.btn_prev}`} onClick={() => setEditPage(pageInfo ? pageInfo.info.prevLink : '')}>
                  Назад
               </button>
               <button
                  className={!pageInfo?.info.nextLink ? cn(styles.btn_next, styles.btn_next_save) : `${styles.btn_next}`}
                  onClick={!pageInfo?.info.nextLink ? handleSaveVacancy : () => setEditPage(pageInfo.info.nextLink)}
               >
                  {!pageInfo?.info.nextLink ? 'Сохранить' : 'Далее'}
               </button>
            </div>
         </main>
      </section>
   );
};

export default CreateNewVacancy;
