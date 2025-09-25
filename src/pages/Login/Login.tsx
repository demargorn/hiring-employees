import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import { fetchRaidaToken, loginActions, loginUser } from '@/app/store/slices/login.slice';
import PasswordInput from '@/shared/components/PasswordInput/PasswordInput';
import Loader from '@/widgets/Loader/Loader';
import styles from './Login.module.css';

const Login = () => {
   const { login, password, newPassword, newPasswordRepeat, loading } = useSelector((s: TypeRootState) => s.login); /** логин и пароль пользователя */
   const [mode, setMode] = useState<string>('login'); /** режим: авторизация или смена пароля */
   const [error, setError] = useState<boolean>(false);
   const [passFocus, setPassFocus] = useState<boolean>(false);

   const location = useLocation();
   const currentURL = location.pathname + location.search + location.hash;

   const dispatch = useDispatch<TypeDispatch>();
   const navigate = useNavigate();

   /** функция авторизации */
   const handleLogin = async () => {
      try {
         /** ждем ответ от сервера */
         const loginResult = await dispatch(loginUser({ login, password }));

         if (loginUser.fulfilled.match(loginResult)) {
            /** если авторизация успешна — запрашиваем токен */
            await dispatch(fetchRaidaToken());

            setPassFocus(false);
            navigate('/vacancies');
         } else {
            console.error('Ошибка авторизации', loginResult.payload);
            setError(true);
         }
      } catch (error) {
         console.error('Неожиданная ошибка', error);
         setError(true);
      }
   };

   useEffect(() => {
      if (!error) {
         return;
      }

      setError(false);
   }, [error]);

   useEffect(() => {
      if (currentURL.includes('password-change')) {
         setMode('passwordChange');
      }
   }, [currentURL.includes]);

   return (
      <article className={styles.container}>
         <main className={styles.main}>
            <img src="/imgs/sidebar/logo.png" alt="сигма лого" className={styles.logo} />
            <h1 className={styles.heading} style={mode !== 'login' ? { marginBottom: 0 } : {}}>
               {mode === 'login' ? 'Авторизация' : 'Смена пароля'}
            </h1>
            <p className={mode === 'login' ? styles.desc__hidden : styles.desc}>Вам необходимо придумать новый пароль для вашего аккаунта</p>
            {mode === 'login' ? (
               <form className={styles.form} autoComplete="false">
                  <input
                     type="text"
                     style={error ? { border: '1px solid var(--error-color)' } : {}}
                     autoComplete="false"
                     placeholder="Логин"
                     className={styles.input}
                     onChange={({ target }) => dispatch(loginActions.setLogin(target.value))}
                     onKeyDown={({ key }) => {
                        if (key === 'Enter') {
                           if (password) {
                              handleLogin();
                           } else {
                              setPassFocus(true);
                           }
                        }
                     }}
                  />
                  <PasswordInput error={error} placeholder="Пароль" onEnter={handleLogin} inFocus={passFocus} />
                  {error && <p className={styles.error}>Неверный логин или пароль</p>}
                  <button type="button" className={styles.btn} disabled={!password || !login || error} style={error ? { marginTop: 0 } : {}} onClick={handleLogin}>
                     {loading ? <Loader /> : 'Войти'}
                  </button>
               </form>
            ) : (
               <form className={styles.form} autoComplete="false">
                  <PasswordInput placeholder="Новый пароль" error={error} />
                  <PasswordInput placeholder="Повторите пароль" error={error} />
                  <div className={styles.error} style={error ? {} : { display: 'none' }}>
                     Пароли не совпадают
                  </div>
                  <button
                     className={styles.btn}
                     type="button"
                     disabled={!newPassword || !newPasswordRepeat}
                     style={error ? { marginTop: 0 } : {}}
                     onClick={() => {
                        if (newPassword !== newPasswordRepeat) {
                           setError(true);
                        } else {
                           setError(false);
                        }
                     }}
                  >
                     Сменить пароль
                  </button>
               </form>
            )}
         </main>
      </article>
   );
};

export default Login;
