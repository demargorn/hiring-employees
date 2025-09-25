import { createSlice, type PayloadAction, type Draft, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type { IResponses, IRaidaAPIResponse } from '@/app/types/types';

/** срез откликов */

interface IResponse {
   name: string;
   surname: string;
   email: string;
   telegram: string;
   portfolio: string;
   resume: string;
   description: string;
}

interface IResponseState {
   response: IResponse;
   responses: Array<IRaidaAPIResponse>;
   errors: Partial<Record<keyof IResponse, string>>;
}

interface IFetchResponsesConfig {
   headers: {
      'Project-ID': string;
      Authorization: string;
   };
}

const patterns: Partial<Record<keyof IResponse, RegExp>> = {
   name: /^(?=.*\S)[A-Za-zА-Яа-яЁё0-9\-/:;' "[\]{}+]{2,60}$/,
   surname: /^(?=.*\S)[A-Za-zА-Яа-яЁё0-9\-/:;' "[\]{}+]{2,60}$/,
   email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
   telegram: /^@[a-zA-Z0-9_]{5,50}$/,
   portfolio: /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d{1,5})?(\/[^\s]*)?$/,
   resume: /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d{1,5})?(\/[^\s]*)?$/
};

const validateField = (field: keyof IResponse, value: string) => {
   if (!patterns[field]) {
      return;
   }

   if (!patterns[field].test(value)) {
      switch (field) {
         case 'name':
            return 'введите ваше имя';
         case 'surname':
            return 'введите вашу фамилию';
         case 'email':
            return 'некорректный email';
         case 'telegram':
            return '@user_name (не менее 5 символов)';
         case 'portfolio':
         case 'resume':
            return 'некорректный url';
      }
   }
   return '';
};

const initialState: IResponseState = {
   response: {
      name: '',
      surname: '',
      email: '',
      telegram: '',
      portfolio: '',
      resume: '',
      description: ''
   },
   responses: [],
   errors: {}
};

/** загрузка числа откликов */
const fetchResponses = createAsyncThunk('response/fetchResponses', async () => {
   const config: IFetchResponsesConfig = {
      headers: {
         'Project-ID': import.meta.env.VITE_PROJECT_ID,
         Authorization: `Bearer ${localStorage.getItem('raidaToken')}`
      }
   };

   try {
      const { data } = await axios.get<IResponses>(`${import.meta.env.VITE_API_RESPONSE_URL}/${import.meta.env.VITE_NODE_ID}`, config);

      return data.data.filter((d: IRaidaAPIResponse) => {
         return d.process.id === import.meta.env.VITE_PROCESS_ID;
      });
   } catch (error) {
      console.error(error);
   }
});

const responseSlice = createSlice({
   name: 'response',
   initialState,
   reducers: {
      updateField: <K extends keyof IResponse>(state: Draft<typeof initialState>, { payload }: PayloadAction<{ field: K; value: IResponse[K] }>) => {
         const { field, value } = payload;

         const finalValue = field === 'telegram' && typeof value === 'string' && !value.startsWith('@') ? (`@${value.replace(/@/g, '')}` as IResponse[K]) : value;

         state.response[field] = finalValue;

         const errorMsg = validateField(field, String(finalValue));

         if (errorMsg) {
            state.errors[field] = errorMsg;
         } else {
            delete state.errors[field];
         }
      },
      resetResponseForm: (state) => {
         state.response = { ...initialState.response };
      }
   },
   extraReducers: (builder) => {
      builder.addCase(fetchResponses.fulfilled, (state, { payload }) => {
         state.responses = payload!;
      });
   }
});

const responseActions = responseSlice.actions;

export { fetchResponses, responseActions };
export default responseSlice.reducer;
