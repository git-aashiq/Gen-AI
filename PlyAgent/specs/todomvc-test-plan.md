# TodoMVC Test Plan

## Scope and observed behavior

- Application: [TodoMVC demo](https://demo.playwright.dev/todomvc)
- The page has a `todos` heading and a `What needs to be done?` input. Pressing Enter adds a non-empty item.
- Each item has a completion checkbox and a Delete control. Double-clicking its title opens an edit field; Enter saves edits and Escape cancels them.
- The list footer shows the number of active items, All / Active / Completed filters, and Clear completed when completed items exist.
- The app stores todo data in browser local storage. With no todos, the task list and todo controls are absent while the heading and input remain.
- Duplicate titles are permitted. Live inspection confirmed that completing or deleting one duplicate affects only that todo.

## Test scenarios

### 1. Add a todo containing spaces

**Preconditions:** Open the app with no saved todos and the All filter selected.

**Test steps:**
1. Enter `Walk the dog` in the `What needs to be done?` input.
2. Press Enter.

**Expected result:** `Walk the dog` appears as one active todo, the input is cleared, and the footer shows `1 item left`.

**Priority:** High

### 2. Add multiple distinct todo items

**Preconditions:** Open the app with no saved todos.

**Test steps:**
1. Add `Buy milk` by entering it and pressing Enter.
2. Add `Walk dog` the same way.

**Expected result:** Both distinct items appear once and remain active; the input is cleared after each submission.

**Priority:** High

### 3. Do not add an empty or whitespace-only todo

**Preconditions:** Open the app with no saved todos.

**Test steps:**
1. Leave the input empty and press Enter.
2. Enter only spaces and press Enter.

**Expected result:** Neither action creates a todo.

**Priority:** Medium

### 4. Return a completed todo to active

**Preconditions:** Add one todo and mark it completed.

**Test steps:**
1. Select the completed todo's checkbox again.

**Expected result:** The todo returns to active. If no other completed todos remain, Clear completed is no longer available.

**Priority:** High

### 5. Edit and save an existing todo

**Preconditions:** Add one active todo.

**Test steps:**
1. Double-click the todo's title.
2. Replace its text with `Buy oat milk`.
3. Press Enter.

**Expected result:** The edit field closes, the updated title is shown once, and the todo's completion state is unchanged.

**Priority:** High

### 6. Cancel an edit

**Preconditions:** Add one todo and open its edit field by double-clicking its title.

**Test steps:**
1. Change the text without saving.
2. Press Escape.

**Expected result:** The edit field closes and the original title remains unchanged.

**Priority:** Medium

### 7. Submit an empty edit

**Preconditions:** Add one todo and open its edit field by double-clicking its title.

**Test steps:**
1. Remove all text from the edit field.
2. Press Enter.

**Expected result:** The todo is removed; as it was the only item, the task list and todo footer disappear. This app treats an empty edit as a delete.

**Priority:** Medium

### 8. Add two todos with the same text

**Preconditions:** Open the app with no saved todos.

**Test steps:**
1. Enter `Call the dentist` and press Enter.
2. Enter `Call the dentist` again and press Enter.

**Expected result:** Two separate active rows with the same title are shown. Duplicate titles are permitted by this application.

**Priority:** High

### 9. Complete one of two same-text todos

**Preconditions:** Add two active todos with the same title and leave All selected.

**Test steps:**
1. Select the completion checkbox in the first row.

**Expected result:** Only the first row is completed; the second remains active. Both rows remain visible under All, and the active-item count is `1 item left`.

**Priority:** High

### 10. Delete one of two same-text todos

**Preconditions:** Add two active todos with the same title.

**Test steps:**
1. Select Delete in the first row.

**Expected result:** Only the selected row is removed; the other same-text todo remains active, and the count is `1 item left`.

**Priority:** High

### 11. Clear completed todos

**Preconditions:** Add three todos, mark two completed, and leave one active.

**Test steps:**
1. Select Clear completed.

**Expected result:** All completed todos are removed, the active todo remains unchanged, and the Clear completed control disappears.

**Priority:** High

### 12. Filter todos by status

**Preconditions:** Add at least one active todo and one completed todo.

**Test steps:**
1. Select Active.
2. Select Completed.
3. Select All.

**Expected result:** Active shows only active todos, Completed shows only completed todos, and All shows both. The selected filter is indicated, and filtering does not change item states or the active-item count.

**Priority:** High

### 13. Verify the remaining-item count boundaries

**Preconditions:** Open the app with no saved todos.

**Test steps:**
1. Add one todo.
2. Add a second todo.
3. Mark one todo completed.
4. Mark the remaining active todo completed.

**Expected result:** The count shows `1 item left`, then `2 items left`, then `1 item left`, then `0 items left`. Completed todos are excluded from the count and singular/plural wording is correct.

**Priority:** High

### 14. Verify the empty-list state

**Preconditions:** Open the app with no saved todos.

**Test steps:**
1. Add one todo.
2. Delete that todo.
3. Inspect the page.

**Expected result:** No todo rows, bulk-completion control, count, filters, or Clear completed control are shown. The `todos` heading and new-todo input remain available; no separate empty-state message is displayed.

**Priority:** Medium

### 15. Retain todos after refreshing

**Preconditions:** Use a browser profile with a clean TodoMVC state and the All filter selected.

**Test steps:**
1. Add two todos and mark one completed.
2. Refresh the page.

**Expected result:** Both todos and their completion states remain after refresh. The active-item count is `1 item left`.

**Priority:** Medium
