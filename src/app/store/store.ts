import { configureStore } from '@reduxjs/toolkit';
import loginReducer from '@/app/store/slices/login.slice';
import vacanciesReducer from '@/app/store/slices/vacancies.slice';
import responseReducer from '@/app/store/slices/response.slice';
import uiReducer from '@/app/store/slices/ui.slice';
import filtersReducer from '@/app/store/slices/filters.slice';

const store = configureStore({
   reducer: {
      login: loginReducer,
      vacancies: vacanciesReducer,
      response: responseReducer,
      uiSmall: uiReducer,
      filters: filtersReducer
   }
});

export type TypeRootState = ReturnType<typeof store.getState>;
export type TypeDispatch = typeof store.dispatch;
export default store;
