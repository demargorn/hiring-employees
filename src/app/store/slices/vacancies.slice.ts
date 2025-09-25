import { createAsyncThunk, createSlice, type Draft, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import type { IVacancy, IVacanciesResponseData } from '@/app/types/types';

/** срез вакансий */

interface IVacancyState {
   items: Array<IVacancy>;
   vacancy: IVacancy;
   cacheVacancy: IVacancy;
   errors: Partial<Record<keyof IVacancy, string>>;
}

const patterns: Partial<Record<keyof IVacancy, RegExp>> = {
   title: /^.{2,60}$/,
   contact_person_phone: /^\+?[0-9]{7,12}$/,
   recruiter_phone: /^\+?[0-9]{7,12}$/,
   recruiter_wa: /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d{1,5})?(\/[^\s]*)?$/,
   contact_person_email: /^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
   recruiter_email: /^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
   contact_person_tg: /^@[a-zA-Z0-9_]{5,50}$/,
   recruiter_tg: /^@[a-zA-Z0-9_]{5,50}$/,
   vacancy_url: /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d{1,5})?(\/[^\s]*)?$/,
   vacancy_img: /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d{1,5})?(\/[^\s]*)?$/,
   preview_img: /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d{1,5})?(\/[^\s]*)?$/
};

const validateField = (field: keyof IVacancy, value: string) => {
   if (!patterns[field]) {
      return;
   }

   /** если строка пустая - не валидируем */
   if (!value.trim()) {
      switch (field) {
         case 'title':
            return 'введите название вакансии';
         default:
            return '';
      }
   }

   if (!patterns[field].test(value)) {
      switch (field) {
         case 'title':
            return 'введите название вакансии';
         case 'contact_person_phone':
         case 'recruiter_phone':
            return 'телефон в формате +79991234567';
         case 'contact_person_email':
         case 'recruiter_email':
            return 'некорректный email';
         case 'contact_person_tg':
         case 'recruiter_tg':
            return '@user_name (не менее 5 символов)';
         case 'recruiter_wa':
         case 'vacancy_url':
         case 'vacancy_img':
         case 'preview_img':
            return 'некорректный url';
      }
   }
   return '';
};

const initialVacancy: IVacancy = {
   id: '',
   title: '',
   required_employees: 1,
   position: '',
   short_description: '',
   requirements: '',
   responsibilities: '',
   benefits: '',
   vacancy_status: 'активная',

   organization_name: '',
   organization_uuid: '',
   teams: '',
   contact_person_name: '',
   organization_description: '',
   contact_person_phone: '',
   contact_person_email: '',
   contact_person_tg: '',

   country: '',
   region: '',
   city: '',
   work_format: '',
   employment_type: '',
   employment_basis: '',
   schedule: '',
   salary_from: '',
   salary_to: '',
   currency: '₽',
   taxes: false,
   salary_period: '',
   frequency: '',

   skills: [],
   education: '',
   experience_required: '',

   recruiter_name: '',
   recruiter_phone: '',
   recruiter_email: '',
   recruiter_tg: '',
   recruiter_wa: '',

   opened_date: '',
   deadline_date: '',
   budget_to: '',
   responsible: '',

   vacancy_url: '',
   vacancy_img: '',
   preview_img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKWyoQRGmgviNdnmr1KM3NnafBuYQ7X3sq_A&s',

   modified_date: '',
   created_date: ''
};

const initialState: IVacancyState = {
   items: [],
   vacancy: { ...initialVacancy },
   cacheVacancy: { ...initialVacancy },
   errors: {}
};

/** получаем вакансии из реестра вакансий */
const fetchVacancies = createAsyncThunk('vacancies/fetchVacancies', async () => {
   const config: { headers: { 'Project-ID': string } } = {
      headers: {
         'Project-ID': import.meta.env.VITE_PROJECT_ID
      }
   };

   try {
      const { data } = await axios.get<IVacanciesResponseData>(`${import.meta.env.VITE_API_VACANCIES_URL}/vacancies/`, config);

      return data.data.map((d) => {
         return {
            ...d.data,
            id: d.id,
            modified_date: d.modified_date,
            created_date: d.created_date
         };
      });
   } catch (error) {
      console.error(error);
   }
});

const vacanciesSlice = createSlice({
   name: 'vacancies',
   initialState,
   reducers: {
      addVacancy: (state, { payload }: PayloadAction<IVacancy>) => {
         const existed = state.items.some((item) => item.id === payload.id);
         /** если не существует - добавляем новую */
         if (!existed) {
            state.items.push(payload);
            return;
         }
      },

      updateVacancyInList: (state, { payload }: PayloadAction<IVacancy>) => {
         const updated = payload;
         state.items = state.items.map((item) => (item.id === updated.id ? updated : item));
      },

      updateField: <K extends keyof IVacancy>(state: Draft<typeof initialState>, { payload }: PayloadAction<{ field: K; value: IVacancy[K] }>) => {
         const { field, value } = payload;

         /** проверка для checkbox */
         if (typeof state.vacancy[field] === 'boolean') {
            state.vacancy[field] = Boolean(value) as IVacancy[K];
         } else {
            state.vacancy[field] = value;
         }

         /** проверка для number */
         if (field === 'required_employees') {
            const numValue = Number(value);
            if (numValue > 99) {
               state.vacancy.required_employees = 99; // ограничиваем значением 99
               return;
            }
         }

         /** автоподстановка @ для telegram и + для phone */
         const finalValue =
            field === 'contact_person_tg' && typeof value === 'string' && !value.startsWith('@')
               ? (`@${value.replace(/@/g, '')}` as IVacancy[K])
               : field === 'recruiter_tg' && typeof value === 'string' && !value.startsWith('@')
               ? (`@${value.replace(/@/g, '')}` as IVacancy[K])
               : field === 'contact_person_phone' && typeof value === 'string' && !value.startsWith('+')
               ? (`+${value.replace(/\+/g, '')}` as IVacancy[K])
               : field === 'recruiter_phone' && typeof value === 'string' && !value.startsWith('+')
               ? (`+${value.replace(/\+/g, '')}` as IVacancy[K])
               : value;

         state.vacancy[field] = finalValue;

         /** валидация */
         const errorMsg = validateField(field, String(finalValue));

         if (errorMsg) {
            state.errors[field] = errorMsg;
         } else {
            delete state.errors[field];
         }
      },

      setVacancy: (state, { payload }: PayloadAction<IVacancy>) => {
         state.vacancy = { ...payload };
      },
      setVacancyById: (state, action: PayloadAction<string>) => {
         const id = action.payload;
         const vacancy = state.items.find((v) => v.id === id);

         if (vacancy) {
            state.vacancy = { ...vacancy };
            state.cacheVacancy = { ...vacancy };
         } else {
            console.warn(`Вакансия с id=${id} не найдена`);
         }
      },
      resetVacancy: (state) => {
         state.vacancy = { ...initialVacancy };
         state.cacheVacancy = { ...initialVacancy };
      },

      setCacheVacancy: (state, { payload }: PayloadAction<IVacancy>) => {
         state.cacheVacancy = { ...payload };
      },

      addVacancySelectedSkills: (state, { payload }: PayloadAction<string>) => {
         const existed = state.vacancy.skills?.some((skill) => skill === payload); /** ищем совпадения по навыку */

         if (existed) {
            return; /** запрещаем добавление одикаковых навыков */
         }

         state.vacancy.skills?.push(payload);
      },
      deleteVacancySelectedSkills: (state, { payload }: PayloadAction<string>) => {
         state.vacancy.skills = state.vacancy.skills?.filter((skill) => skill !== payload);
      },

      /** очищаем список вакансий */
      clearVacancies: (state) => {
         state.items = [];
      }
   },
   extraReducers: (builder) => {
      builder.addCase(fetchVacancies.fulfilled, (state, { payload }) => {
         state.items = payload!;
      });
   }
});

const vacanciesActions = vacanciesSlice.actions;

export { fetchVacancies, vacanciesActions };
export { initialState };
export default vacanciesSlice.reducer;
