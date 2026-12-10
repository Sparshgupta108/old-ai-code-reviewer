import { createSlice, PayloadAction } from "@reduxjs/toolkit";
export type Language = "javascript" | "python" | "java" | "cpp";
export type TestCase = { id: number; input: string; expected: string };
type WorkspaceState = { language: Language; code: string; reviewType: string; testCases: TestCase[] };
const snippets: Record<Language, string> = {
 javascript: "const fs = require('fs');\nconst nums = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).filter(Boolean).map(Number);\nconsole.log(nums.reduce((sum, n) => sum + n, 0));",
 python: "nums = list(map(int, input().split()))\nprint(sum(nums))",
 java: "import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int sum = 0;\n    while (sc.hasNextInt()) sum += sc.nextInt();\n    System.out.println(sum);\n  }\n}",
 cpp: "#include <iostream>\nusing namespace std;\nint main() {\n  int n, sum = 0;\n  while (cin >> n) sum += n;\n  cout << sum << endl;\n  return 0;\n}"
};
const initialState: WorkspaceState = { language: "javascript", code: snippets.javascript, reviewType: "Interview-ready", testCases: [{ id: 1, input: "10 20 30", expected: "60" }, { id: 2, input: "0", expected: "0" }] };
const slice = createSlice({ name: "workspace", initialState, reducers: {
 setLanguage(state, action: PayloadAction<Language>) { state.language = action.payload; state.code = snippets[action.payload]; },
 setCode(state, action: PayloadAction<string>) { state.code = action.payload; },
 setReviewType(state, action: PayloadAction<string>) { state.reviewType = action.payload; },
 updateTestCase(state, action: PayloadAction<{ id: number; field: "input" | "expected"; value: string }>) { const item = state.testCases.find(t => t.id === action.payload.id); if (item) item[action.payload.field] = action.payload.value; },
 addTestCase(state) { if (state.testCases.length < 5) state.testCases.push({ id: Date.now(), input: "", expected: "" }); },
 removeTestCase(state, action: PayloadAction<number>) { if (state.testCases.length > 1) state.testCases = state.testCases.filter(t => t.id !== action.payload); },
 resetCode(state) { state.code = snippets[state.language]; }
}});
export const { setLanguage, setCode, setReviewType, updateTestCase, addTestCase, removeTestCase, resetCode } = slice.actions;
export default slice.reducer;