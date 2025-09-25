import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface IUIState {
   isMenuSmall: boolean;
}

const initialState: IUIState = {
   isMenuSmall: false
};

const uiSlice = createSlice({
   name: 'ui',
   initialState,
   reducers: {
      setMenuSmall: (state, { payload }: PayloadAction<boolean>) => {
         state.isMenuSmall = payload;
      }
   }
});

const uiActions = uiSlice.actions;

export { uiActions };
export default uiSlice.reducer;
