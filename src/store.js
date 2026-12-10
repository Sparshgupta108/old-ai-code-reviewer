import { configureStore, createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const sampleCode = `const fs = require("fs");
const nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean).map(Number);
console.log(nums.reduce((sum, value) => sum + value, 0));`;

export const submitReview = createAsyncThunk("review/submit", async (_, { getState, rejectWithValue }) => {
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
});

export const executeCode = createAsyncThunk("workspace/execute", async (_, { getState, rejectWithValue }) => {
  const { code, language, testCases } = getState().workspace;
  try {
    const response = await fetch("/api/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, language, testCases })
    });
    const data = await response.json();
    if (!response.ok) return rejectWithValue(data.error || "Code execution failed.");
    return data;
  } catch (error) {
    return rejectWithValue(error.message || "Unable to reach the code runner.");
  }
});

const workspaceSlice = createSlice({
  name: "workspace",
  initialState: {
    code: sampleCode,
    language: "javascript",
    reviewType: "Interview-ready review",
    review: "",
    status: "idle",
    error: "",
    testCases: [
      { id: 1, input: "10 20 30", expected: "60" },
      { id: 2, input: "0", expected: "0" }
    ],
    execution: null,
    executionStatus: "idle",
    executionError: ""
  },
  reducers: {
    setCode(state, action) { state.code = action.payload; },
    setLanguage(state, action) { state.language = action.payload; },
    setReviewType(state, action) { state.reviewType = action.payload; },
    loadSample(state) {
      if (state.language === "python") {
        state.code = "nums = list(map(int, input().split()))\nprint(sum(nums))";
      } else if (state.language === "java") {
        state.code = "import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int sum = 0;\n    while (sc.hasNextInt()) sum += sc.nextInt();\n    System.out.println(sum);\n  }\n}";
      } else if (state.language === "cpp") {
        state.code = "#include <iostream>\nusing namespace std;\nint main() {\n  int n, sum = 0;\n  while (cin >> n) sum += n;\n  cout << sum << endl;\n  return 0;\n}";
      } else {
        state.code = sampleCode;
      }
      state.testCases = [{ id: 1, input: "10 20 30", expected: "60" }, { id: 2, input: "0", expected: "0" }];
      state.execution = null;
      state.executionStatus = "idle";
      state.executionError = "";
    },
    clearReview(state) { state.review = ""; state.error = ""; state.status = "idle"; },
    updateTestCase(state, action) {
      const { id, field, value } = action.payload;
      const item = state.testCases.find((test) => test.id === id);
      if (item && (field === "input" || field === "expected")) item[field] = value;
    },
    addTestCase(state) {
      if (state.testCases.length < 5) state.testCases.push({ id: Date.now(), input: "", expected: "" });
    },
    removeTestCase(state, action) {
      if (state.testCases.length > 1) state.testCases = state.testCases.filter((test) => test.id !== action.payload);
    }
  },
  extraReducers(builder) {
    builder
      .addCase(submitReview.pending, (state) => { state.status = "loading"; state.error = ""; state.review = ""; })
      .addCase(submitReview.fulfilled, (state, action) => { state.status = "succeeded"; state.review = action.payload; })
      .addCase(submitReview.rejected, (state, action) => { state.status = "failed"; state.error = action.payload || "Something went wrong."; })
      .addCase(executeCode.pending, (state) => { state.executionStatus = "loading"; state.executionError = ""; state.execution = null; })
      .addCase(executeCode.fulfilled, (state, action) => { state.executionStatus = "succeeded"; state.execution = action.payload; })
      .addCase(executeCode.rejected, (state, action) => { state.executionStatus = "failed"; state.executionError = action.payload || "Execution failed."; });
  }
});

export const { setCode, setLanguage, setReviewType, loadSample, clearReview, updateTestCase, addTestCase, removeTestCase } = workspaceSlice.actions;
export const store = configureStore({ reducer: { workspace: workspaceSlice.reducer } });