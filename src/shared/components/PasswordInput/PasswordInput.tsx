import { useEffect, useState, useRef } from 'react';
import { useDispatch } from 'react-redux';
import type { TypeDispatch } from '@/app/store/store';
import { loginActions } from '@/app/store/slices/login.slice';
import styles from './PasswordInput.module.css';

type TypePasswordInputProps = {
   error: boolean;
   placeholder: string;
   onEnter?: () => void;
   inFocus?: boolean;
};

const PasswordInput = (props: TypePasswordInputProps) => {
   const [passStatus, setPassStatus] = useState<string>('password');
   const passwordEl = useRef<HTMLInputElement>(null);
   const dispatch = useDispatch<TypeDispatch>();

   useEffect(() => {
      if (!props.inFocus) {
         return;
      }

      passwordEl.current?.focus();
   }, [props.inFocus]);

   return (
      <div className={styles.pass_container}>
         <input
            ref={passwordEl}
            type={passStatus}
            autoComplete="new-password"
            className={styles.input_container}
            style={props.error ? { border: '1px solid var(--error-color)' } : {}}
            placeholder={props.placeholder}
            onChange={({ target }) =>
               props.placeholder === 'Новый пароль'
                  ? dispatch(loginActions.setNewPassword(target.value))
                  : props.placeholder === 'Повторите пароль'
                  ? dispatch(loginActions.setNewPasswordRepeat(target.value))
                  : dispatch(loginActions.setPassword(target.value))
            }
            onKeyDown={({ key }) => {
               if (key === 'Enter' && props.onEnter) {
                  props.onEnter();
               }
            }}
         />
         <button type="button" className={styles.show_pass_btn} onClick={() => (passStatus === 'password' ? setPassStatus('text') : setPassStatus('password'))}></button>
      </div>
   );
};

export default PasswordInput;
