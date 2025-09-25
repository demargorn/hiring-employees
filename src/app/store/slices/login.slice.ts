import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import axios, { type AxiosError } from 'axios';
import type { ILoginInfo, TypeLoginResponse } from '@/app/types/types';

interface ILoginState {
   login: string;
   password: string;
   newPassword: string;
   newPasswordRepeat: string;
   loading: boolean;
   error: string | null;
}

interface IRaidaToken {
   access_token: string;
   loading: boolean;
   error: string | null;
}

interface IFormData {
   username: string;
   password: string;
}

interface ILoginFormData {
   username: string;
   password: string;
}

interface ILoginConfig {
   headers: {
      'Project-ID': string;
      'Content-Type': string;
   };
}

const initialState: ILoginState = {
   login: '',
   password: '',
   newPassword: '',
   newPasswordRepeat: '',
   loading: false,
   error: null
};

const fetchRaidaToken = createAsyncThunk<string, void, { rejectValue: string }>('login/fetchRaidaToken', async (_, { rejectWithValue }) => {
   const config = {
      headers: {
         accept: 'application/json',
         'Content-Type': 'application/x-www-form-urlencoded'
      }
   };

   const formData: IFormData = {
      username: import.meta.env.VITE_RAIDA_USERNAME,
      password: import.meta.env.VITE_RAIDA_PASSWORD
   };

   try {
      const { data } = await axios.post<IRaidaToken>(import.meta.env.VITE_API_GET_ACESS_TOKEN, formData, config);
      localStorage.setItem('raidaToken', data.access_token);
      return data.access_token;
   } catch (e) {
      const error = e as AxiosError<{ message: string }>;
      return rejectWithValue(error.response?.data.message || 'Ошибка авторизации');
   }
});

const loginUser = createAsyncThunk<void, { login: string; password: string }, { rejectValue: string }>('login/loginUser', async ({ login, password }, { rejectWithValue }) => {
   try {
      const formData: ILoginFormData = {
         username: login,
         password: password
      };

      const config: ILoginConfig = {
         headers: {
            'Project-ID': import.meta.env.VITE_PROJECT_ID,
            'Content-Type': 'application/x-www-form-urlencoded'
         }
      };

      const response = await axios.post<TypeLoginResponse>(`${import.meta.env.VITE_API_USER_URL}/auth/login`, formData, config);

      const data: ILoginInfo = response.data.data[0];

      if (!data) {
         return rejectWithValue('Ошибка авторизации');
      }

      /** сохраняем токен авторизации */
      localStorage.setItem('accessToken', data.auth_data.access_token);

      /** сохраняем данные пользователя */
      localStorage.setItem('profileID', data.profile_data.profile_id);
      localStorage.setItem('userID', data.user_data.user_id);
      localStorage.setItem('login', data.user_data.login);
      localStorage.setItem('first_name', data.profile_data.first_name);
      localStorage.setItem('last_name', data.profile_data.last_name);
   } catch (e) {
      const error = e as AxiosError<{ message: string }>;
      return rejectWithValue(error.response?.data.message || 'Неизвестная ошибка');
   }
});

const loginSlice = createSlice({
   name: 'login',
   initialState,
   reducers: {
      setLogin: (state, { payload }: PayloadAction<string>) => {
         state.login = payload;
         state.error = null;
      },
      setPassword: (state, { payload }: PayloadAction<string>) => {
         state.password = payload;
         state.error = null;
      },
      setNewPassword: (state, { payload }: PayloadAction<string>) => {
         state.newPassword = payload;
         state.error = null;
      },
      setNewPasswordRepeat: (state, { payload }: PayloadAction<string>) => {
         state.newPasswordRepeat = payload;
         state.error = null;
      }
   },
   extraReducers: (builder) => {
      builder
         .addCase(loginUser.pending, (state) => {
            state.loading = true;
            state.error = null;
         })
         .addCase(loginUser.fulfilled, (state) => {
            state.loading = false;
            state.error = null;
         })
         .addCase(loginUser.rejected, (state, { payload }) => {
            state.loading = false;
            state.error = payload ?? 'Неизвестная ошибка';
         });
   }
});

const loginActions = loginSlice.actions;

export { fetchRaidaToken, loginUser, loginActions };
export default loginSlice.reducer;
