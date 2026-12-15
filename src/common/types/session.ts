import { Issue } from "./issue.js";

/** Everything learned about a page besides the values themselves. */
export interface SessionReport {
    issues: Issue[];
    inferredValueSource: Record<string, string>;
    unmappedFields: Record<string, string>;
    hasErrors: boolean;
}