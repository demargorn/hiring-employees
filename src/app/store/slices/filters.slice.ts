import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { TypeCategory } from '@/app/types/types';

interface IFilters {
   term: string;
   activeCategory: TypeCategory;
   currentPage: number;
}

const initialState: IFilters = {
   term: '',
   activeCategory: 'Все вакансии',
   currentPage: 1
};

const filtersSlice = createSlice({
   name: 'filters',
   initialState,
   reducers: {
      setTerm(state, { payload }: PayloadAction<string>) {
         state.term = payload;
         state.currentPage = 1;
      },
      setActiveCategory(state, { payload }: PayloadAction<TypeCategory>) {
         state.activeCategory = payload;
         state.currentPage = 1;
      },
      setPage(state, { payload }: PayloadAction<number>) {
         state.currentPage = payload;
      }
   }
});

const filtersActions = filtersSlice.actions;

export { filtersActions };
export default filtersSlice.reducer;
