import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { COLUMN_ORDER, type TaskColumn } from "@/types/task";

const PAGE_SIZE = 4;

function createVisibleCounts() {
  return COLUMN_ORDER.reduce<Record<TaskColumn, number>>(
    (accumulator, column) => {
      accumulator[column] = PAGE_SIZE;
      return accumulator;
    },
    {} as Record<TaskColumn, number>,
  );
}

type DashboardState = {
  searchTerm: string;
  visibleCounts: Record<TaskColumn, number>;
};

const initialState: DashboardState = {
  searchTerm: "",
  visibleCounts: createVisibleCounts(),
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
      state.visibleCounts = createVisibleCounts();
    },
    loadMore(state, action: PayloadAction<TaskColumn>) {
      state.visibleCounts[action.payload] += PAGE_SIZE;
    },
  },
});

export const { loadMore, setSearchTerm } = dashboardSlice.actions;
export const dashboardReducer = dashboardSlice.reducer;
