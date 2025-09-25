import { useState, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import cn from 'classnames';
import axios from 'axios';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import { responseActions } from '@/app/store/slices/response.slice';
import type { IResponses } from '@/app/types/types';
import ResponseSent from '@/widgets/ResponseSent/ResponseSent';
import Loader from '@/widgets/Loader/Loader';
import styles from './Response.module.css';

type TypeResponseProps = {
   clicked: boolean;
   setClicked: (arg: boolean) => void;
   id: string;
};

interface IResponsesConfig {
   headers: {
      'Content-Type': string;
      'Project-ID': string;
      Authorization: string;
   };
}

const Response = (props: TypeResponseProps) => {
   const { response, errors } = useSelector((s: TypeRootState) => s.response); /** форма отклика */
   const [uploading, setUploading] = useState<boolean>(false); /** статус отправки */
   const [sent, setSent] = useState<boolean>(false); /** отправлен/не отправлен отклик */
   const [error, setError] = useState<boolean>(false); /** статус ошибки */
   const dispatch = useDispatch<TypeDispatch>();

   /** обязательные поля */
   const requiredFields = [response.name, response.surname, response.email, response.telegram, response.portfolio, response.resume];

   /** кнопка активна только если все обязательные поля непустые */
   const isActive = requiredFields.every((field) => field.trim() !== '');

   /** функция отправки формы отклика */
   const handleSumbitForm = async (e: FormEvent) => {
      e.preventDefault();

      const formData = JSON.stringify({
         id: import.meta.env.VITE_PROCESS_ID,
         status_id: import.meta.env.VITE_STATUS_ID,
         description: response.description,
         custom_fields: {
            cf_client: {
               last_name: response.surname,
               first_name: response.name
            },
            cf_contact: {
               email: response.email,
               tg: response.telegram
            },
            cf_portfolio: response.portfolio,
            cf_cv_url: response.resume,
            cf_vacancy_id: props.id
         }
      });

      /** конфиг для axios */
      const config: IResponsesConfig = {
         headers: {
            'Content-Type': 'application/json',
            'Project-ID': import.meta.env.VITE_PROJECT_ID,
            Authorization: `Bearer ${localStorage.getItem('raidaToken')}`
         }
      };

      setUploading(true);
      try {
         await axios.post<IResponses>(`${import.meta.env.VITE_API_RESPONSE_URL}/${import.meta.env.VITE_NODE_ID}/${import.meta.env.VITE_PROCESS_ID}`, formData, config);
      } catch (error) {
         console.error(error);
         setUploading(false);
         setError(true);
      }

      dispatch(responseActions.resetResponseForm()); /** сбрасываем форму */
      setSent(true);
      setUploading(false);
   };

   return (
      <>
         {!error && !uploading && sent && <ResponseSent query="Ваш отклик успешно отправлен!" color="#348638" active={sent} setActive={setSent} setClicked={props.setClicked} />}

         {error && <ResponseSent query="Что-то пошло не так :(" color="#e65443" active={sent} setActive={setSent} setClicked={props.setClicked} />}

         <section className={props.clicked ? cn(styles.container, styles.active) : `${styles.container}`} onClick={() => props.setClicked(false)} style={sent ? { display: 'none' } : {}}>
            <div className={props.clicked ? cn(styles.content, styles.active) : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
               <header className={styles.header}>
                  <h4 className={styles.title}>Отклик на вакансию</h4>
                  <button className={styles.close_btn} onClick={() => props.setClicked(false)}></button>
               </header>

               <hr className={styles.divider} />

               <h4 className={styles.secondary_title}>Заполните все поля формы для отклика</h4>

               <form action="" className={styles.response_form} onSubmit={handleSumbitForm}>
                  <div className={styles.input_container}>
                     <div className={styles.input}>
                        <label htmlFor="name" className={styles.input_label}>
                           Имя<span style={{ color: '#EA7F8B' }}>*</span>
                        </label>
                        <input
                           id="name"
                           type="text"
                           name="name"
                           value={response.name}
                           placeholder="Введите текст"
                           className={styles.input_text}
                           style={errors.name ? { border: '1px solid var(--error-color)' } : {}}
                           onChange={({ target }) => dispatch(responseActions.updateField({ field: 'name', value: target.value }))}
                        />
                        {errors.name && <p style={{ color: 'var(--error-color)' }}>{errors.name}</p>}
                     </div>
                     <div className={styles.input}>
                        <label htmlFor="surname" className={styles.input_label}>
                           Фамилия<span style={{ color: '#EA7F8B' }}>*</span>
                        </label>
                        <input
                           id="surname"
                           type="text"
                           name="surname"
                           value={response.surname}
                           placeholder="Введите текст"
                           className={styles.input_text}
                           style={errors.surname ? { border: '1px solid var(--error-color)' } : {}}
                           onChange={({ target }) => dispatch(responseActions.updateField({ field: 'surname', value: target.value }))}
                        />
                        {errors.surname && <p style={{ color: 'var(--error-color)' }}>{errors.surname}</p>}
                     </div>
                  </div>
                  <div className={styles.input_container}>
                     <div className={styles.input}>
                        <label htmlFor="email" className={styles.input_label}>
                           Адрес электронной почты<span style={{ color: '#EA7F8B' }}>*</span>
                        </label>
                        <input
                           id="email"
                           type="text"
                           name="email"
                           value={response.email}
                           placeholder="Введите текст"
                           className={styles.input_text}
                           style={errors.email ? { border: '1px solid var(--error-color)' } : {}}
                           onChange={({ target }) => dispatch(responseActions.updateField({ field: 'email', value: target.value }))}
                        />
                        {errors.email && <p style={{ color: 'var(--error-color)' }}>{errors.email}</p>}
                     </div>
                     <div className={styles.input}>
                        <label htmlFor="telegram" className={styles.input_label}>
                           Telegram<span style={{ color: '#EA7F8B' }}>*</span>
                        </label>
                        <input
                           id="telegram"
                           type="text"
                           name="telegram"
                           value={response.telegram}
                           placeholder="Введите текст"
                           className={styles.input_text}
                           style={errors.telegram ? { border: '1px solid var(--error-color)' } : {}}
                           onChange={({ target }) => dispatch(responseActions.updateField({ field: 'telegram', value: target.value }))}
                        />
                        {errors.telegram && <p style={{ color: 'var(--error-color)' }}>{errors.telegram}</p>}
                     </div>
                  </div>
                  <div className={styles.input_container}>
                     <div className={styles.input}>
                        <label htmlFor="portfolio" className={styles.input_label}>
                           Ссылка на портфолио<span style={{ color: '#EA7F8B' }}>*</span>
                        </label>
                        <input
                           id="portfolio"
                           type="text"
                           name="portfolio"
                           value={response.portfolio}
                           placeholder="Введите текст"
                           className={styles.input_text}
                           style={errors.portfolio ? { border: '1px solid var(--error-color)' } : {}}
                           onChange={({ target }) => dispatch(responseActions.updateField({ field: 'portfolio', value: target.value }))}
                        />
                        {errors.portfolio && <p style={{ color: 'var(--error-color)' }}>{errors.portfolio}</p>}
                     </div>
                     <div className={styles.input}>
                        <label htmlFor="resume" className={styles.input_label}>
                           Ссылка на резюме<span style={{ color: '#EA7F8B' }}>*</span>
                        </label>
                        <input
                           id="resume"
                           type="text"
                           name="resume"
                           value={response.resume}
                           placeholder="Введите текст"
                           className={styles.input_text}
                           style={errors.resume ? { border: '1px solid var(--error-color)' } : {}}
                           onChange={({ target }) => dispatch(responseActions.updateField({ field: 'resume', value: target.value }))}
                        />
                        {errors.resume && <p style={{ color: 'var(--error-color)' }}>{errors.resume}</p>}
                     </div>
                  </div>
                  <div className={styles.input_textarea}>
                     <label htmlFor="comments" className={styles.input_label}>
                        Комментарий / сопроводительное письмо
                     </label>
                     <textarea
                        id="comments"
                        name="comments"
                        rows={4}
                        value={response.description}
                        placeholder="Введите текст"
                        className={styles.input_text}
                        onChange={({ target }) => dispatch(responseActions.updateField({ field: 'description', value: target.value }))}
                     />
                  </div>
                  <button className={isActive ? styles.response_btn : cn(styles.response_btn, styles.response_btn__disable)}>{uploading ? <Loader /> : 'Отправить отклик'}</button>
               </form>
            </div>
         </section>
      </>
   );
};

export default Response;
