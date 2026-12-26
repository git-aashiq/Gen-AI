const { test, expect } = require('@playwright/test');

const APP_URL = 'https://demo.playwright.dev/todomvc';

function todoRows(page) {
  return page.getByRole('listitem').filter({
    has: page.getByRole('checkbox', { name: 'Toggle Todo' }),
  });
}

function todoRow(page, title) {
  return todoRows(page).filter({
    has: page.getByText(title, { exact: true }),
  });
}

function remainingCount(page) {
  return page.getByText(/^\d+ items? left$/);
}

async function addTodo(page, title) {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill(title);
  await input.press('Enter');
}

async function deleteTodo(row) {
  await row.hover();
  await row.getByRole('button', { name: 'Delete' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto(APP_URL);
  await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
});

test('adds a todo containing spaces', async ({ page }) => {
  await addTodo(page, 'Walk the dog');

  await expect(todoRow(page, 'Walk the dog')).toHaveCount(1);
  await expect(todoRow(page, 'Walk the dog').getByRole('checkbox', { name: 'Toggle Todo' })).not.toBeChecked();
  await expect(page.getByPlaceholder('What needs to be done?')).toHaveValue('');
  await expect(remainingCount(page)).toHaveText('1 item left');
});

test('adds multiple distinct todo items', async ({ page }) => {
  await addTodo(page, 'Buy milk');
  await expect(page.getByPlaceholder('What needs to be done?')).toHaveValue('');
  await addTodo(page, 'Walk dog');

  await expect(todoRows(page)).toHaveCount(2);
  await expect(todoRow(page, 'Buy milk')).toHaveCount(1);
  await expect(todoRow(page, 'Walk dog')).toHaveCount(1);
  await expect(todoRows(page).getByRole('checkbox', { name: 'Toggle Todo' }).first()).not.toBeChecked();
  await expect(todoRows(page).getByRole('checkbox', { name: 'Toggle Todo' }).last()).not.toBeChecked();
  await expect(page.getByPlaceholder('What needs to be done?')).toHaveValue('');
});

test('does not add an empty or whitespace-only todo', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');

  await input.fill('');
  await input.press('Enter');
  await expect(todoRows(page)).toHaveCount(0);

  await input.fill('   ');
  await input.press('Enter');
  await expect(todoRows(page)).toHaveCount(0);
});

test('returns a completed todo to active', async ({ page }) => {
  await addTodo(page, 'Pay rent');
  const checkbox = todoRow(page, 'Pay rent').getByRole('checkbox', { name: 'Toggle Todo' });

  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

  await checkbox.uncheck();
  await expect(checkbox).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'Clear completed' })).toBeHidden();
});

test('edits and saves an existing todo', async ({ page }) => {
  await addTodo(page, 'Buy milk');
  await todoRow(page, 'Buy milk').getByText('Buy milk', { exact: true }).dblclick();

  const editInput = page.getByRole('textbox', { name: 'Edit' });
  await editInput.fill('Buy oat milk');
  await editInput.press('Enter');

  await expect(todoRow(page, 'Buy milk')).toHaveCount(0);
  await expect(todoRow(page, 'Buy oat milk')).toHaveCount(1);
  await expect(todoRow(page, 'Buy oat milk').getByRole('checkbox', { name: 'Toggle Todo' })).not.toBeChecked();
  await expect(editInput).toBeHidden();
});

test('cancels an edit with Escape', async ({ page }) => {
  await addTodo(page, 'Original title');
  await todoRow(page, 'Original title').getByText('Original title', { exact: true }).dblclick();

  const editInput = page.getByRole('textbox', { name: 'Edit' });
  await editInput.fill('Temporary title');
  await editInput.press('Escape');

  await expect(todoRow(page, 'Original title')).toHaveCount(1);
  await expect(todoRow(page, 'Temporary title')).toHaveCount(0);
  await expect(editInput).toBeHidden();
});

test('removes a todo when its edit is submitted empty', async ({ page }) => {
  await addTodo(page, 'Temporary item');
  await todoRow(page, 'Temporary item').getByText('Temporary item', { exact: true }).dblclick();

  const editInput = page.getByRole('textbox', { name: 'Edit' });
  await editInput.fill('');
  await editInput.press('Enter');

  await expect(todoRows(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
  await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();
  await expect(remainingCount(page)).toHaveCount(0);
});

test('allows two todos with the same title', async ({ page }) => {
  await addTodo(page, 'Call the dentist');
  await addTodo(page, 'Call the dentist');

  await expect(todoRow(page, 'Call the dentist')).toHaveCount(2);
  await expect(todoRows(page)).toHaveCount(2);
  await expect(todoRows(page).getByRole('checkbox', { name: 'Toggle Todo' }).first()).not.toBeChecked();
  await expect(todoRows(page).getByRole('checkbox', { name: 'Toggle Todo' }).last()).not.toBeChecked();
});

test('completes only the selected one of two same-title todos', async ({ page }) => {
  await addTodo(page, 'Call the dentist');
  await addTodo(page, 'Call the dentist');

  const checkboxes = todoRows(page).getByRole('checkbox', { name: 'Toggle Todo' });
  await checkboxes.first().check();

  await expect(checkboxes.first()).toBeChecked();
  await expect(checkboxes.last()).not.toBeChecked();
  await expect(todoRow(page, 'Call the dentist')).toHaveCount(2);
  await expect(remainingCount(page)).toHaveText('1 item left');
});

test('deletes only the selected one of two same-title todos', async ({ page }) => {
  await addTodo(page, 'Call the dentist');
  await addTodo(page, 'Call the dentist');

  await deleteTodo(todoRows(page).first());

  await expect(todoRow(page, 'Call the dentist')).toHaveCount(1);
  await expect(todoRows(page).getByRole('checkbox', { name: 'Toggle Todo' })).not.toBeChecked();
  await expect(remainingCount(page)).toHaveText('1 item left');
});

test('clears all completed todos and keeps active todos', async ({ page }) => {
  await addTodo(page, 'Read a book');
  await addTodo(page, 'Water plants');
  await addTodo(page, 'Pay bills');
  await todoRow(page, 'Read a book').getByRole('checkbox', { name: 'Toggle Todo' }).check();
  await todoRow(page, 'Water plants').getByRole('checkbox', { name: 'Toggle Todo' }).check();

  await page.getByRole('button', { name: 'Clear completed' }).click();

  await expect(todoRows(page)).toHaveCount(1);
  await expect(todoRow(page, 'Pay bills')).toHaveCount(1);
  await expect(todoRow(page, 'Read a book')).toHaveCount(0);
  await expect(todoRow(page, 'Water plants')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Clear completed' })).toBeHidden();
  await expect(remainingCount(page)).toHaveText('1 item left');
});

test('filters todos by Active, Completed, and All', async ({ page }) => {
  await addTodo(page, 'Read a book');
  await addTodo(page, 'Water plants');
  await addTodo(page, 'Pay bills');
  await todoRow(page, 'Water plants').getByRole('checkbox', { name: 'Toggle Todo' }).check();

  const activeFilter = page.getByRole('link', { name: 'Active' });
  await activeFilter.click();
  await expect(activeFilter).toHaveClass(/selected/);
  await expect(todoRows(page)).toHaveCount(2);
  await expect(todoRow(page, 'Read a book')).toHaveCount(1);
  await expect(todoRow(page, 'Pay bills')).toHaveCount(1);
  await expect(todoRow(page, 'Water plants')).toHaveCount(0);
  await expect(remainingCount(page)).toHaveText('2 items left');

  const completedFilter = page.getByRole('link', { name: 'Completed' });
  await completedFilter.click();
  await expect(completedFilter).toHaveClass(/selected/);
  await expect(todoRows(page)).toHaveCount(1);
  await expect(todoRow(page, 'Water plants')).toHaveCount(1);
  await expect(todoRow(page, 'Read a book')).toHaveCount(0);
  await expect(todoRow(page, 'Pay bills')).toHaveCount(0);
  await expect(remainingCount(page)).toHaveText('2 items left');

  const allFilter = page.getByRole('link', { name: 'All' });
  await allFilter.click();
  await expect(allFilter).toHaveClass(/selected/);
  await expect(todoRows(page)).toHaveCount(3);
  await expect(remainingCount(page)).toHaveText('2 items left');
});

test('shows the remaining-item count boundaries', async ({ page }) => {
  await addTodo(page, 'First item');
  await expect(remainingCount(page)).toHaveText('1 item left');

  await addTodo(page, 'Second item');
  await expect(remainingCount(page)).toHaveText('2 items left');

  await todoRow(page, 'First item').getByRole('checkbox', { name: 'Toggle Todo' }).check();
  await expect(remainingCount(page)).toHaveText('1 item left');

  await todoRow(page, 'Second item').getByRole('checkbox', { name: 'Toggle Todo' }).check();
  await expect(remainingCount(page)).toHaveText('0 items left');
});

test('shows the empty-list state after deleting the last todo', async ({ page }) => {
  await addTodo(page, 'Last item');
  await deleteTodo(todoRow(page, 'Last item'));

  await expect(todoRows(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
  await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Mark all as complete' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'All' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Active' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Completed' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Clear completed' })).toHaveCount(0);
  await expect(remainingCount(page)).toHaveCount(0);
});

test('retains todo titles and completion state after refresh', async ({ page }) => {
  await addTodo(page, 'Read a book');
  await addTodo(page, 'Pay bills');
  await todoRow(page, 'Read a book').getByRole('checkbox', { name: 'Toggle Todo' }).check();

  await page.reload();

  await expect(todoRows(page)).toHaveCount(2);
  await expect(todoRow(page, 'Read a book').getByRole('checkbox', { name: 'Toggle Todo' })).toBeChecked();
  await expect(todoRow(page, 'Pay bills').getByRole('checkbox', { name: 'Toggle Todo' })).not.toBeChecked();
  await expect(remainingCount(page)).toHaveText('1 item left');
});
