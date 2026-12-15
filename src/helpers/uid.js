let last = 0;
/** An id that is unique for this page load; nothing is stored beyond it. */
export const uid = (prefix = "id") => `${prefix}-${(last += 1)}`;
