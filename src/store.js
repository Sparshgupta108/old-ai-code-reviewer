import { configureStore, createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const submitReview = createAsyncThunk(
  "review/submit",
  async (_, { getState, rejectWithValue }) => {
    const { code, language, reviewType } = getState().workspace;
    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, reviewType })
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.error || "Review request failed.");
      return data.review || "The reviewer returned an empty response.";
    } catch (error) {
      return rejectWithValue(error.message || "Unable to reach the review server.");
    }
  }
);

const sampleCode = `function calculateTotal(items) {
  let total = 0;

  for (let i = 0; i <= items.length; i++) {
    total += items[i].price;
  }

  return total;
}`;

const workspaceSlice = createSlice({
  name: "workspace",
  initialState: {
    code: sampleCode,
    language: "javascript",
    reviewType: "Interview-ready review",
    review: "",
    status: "idle",
    error: ""
  },
  reducers: {
    setCode(state, action) { state.code = action.payload; },
    setLanguage(state, action) { state.language = action.payload; },
    setReviewType(state, action) { state.reviewType = action.payload; },
    loadSample(state) { state.code = sampleCode; },
    clearReview(state) { state.review = ""; state.error = ""; state.status = "idle"; }
  },
  extraReducers(builder) {
    builder
      .addCase(submitReview.pending, (state) => { state.status = "loading"; state.error = ""; state.review = ""; })
      .addCase(submitReview.fulfilled, (state, action) => { state.status = "succeeded"; state.review = action.payload; })
      .addCase(submitReview.rejected, (state, action) => { state.status = "failed"; state.error = action.payload || "Something went wrong."; });
  }
});

export const { setCode, setLanguage, setReviewType, loadSample, clearReview } = workspaceSlice.actions;
export const store = configureStore({ reducer: { workspace: workspaceSlice.reducer } });