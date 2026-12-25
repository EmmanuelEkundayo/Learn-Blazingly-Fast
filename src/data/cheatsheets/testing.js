const testing = {
  id: 'testing',
  title: 'Testing',
  color: 'emerald',
  category: 'Career',
  description: 'Unit testing with Jest, integration testing with RTL, and end-to-end testing with Cypress',
  sections: [
    {
      title: 'Testing Pyramid',
      items: [
        { label: 'Unit Tests', language: 'javascript', code: `test('sum(1, 2) is 3', () => { expect(sum(1, 2)).toBe(3); });`, note: 'Fast, isolated, and numerous; tests individual functions or classes' },
        { label: 'Integration Tests', language: 'javascript', code: `import { render, screen } from '@testing-library/react'\nimport userEvent from '@testing-library/user-event'\n\ntest('form submits what was typed', async () => {\n  const onSubmit = vi.fn()                 // jest.fn() in Jest\n  render(<SignupForm onSubmit={onSubmit} />)\n\n  await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com')\n  await userEvent.click(screen.getByRole('button', { name: 'Sign up' }))\n\n  expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@example.com' })\n})`, note: 'Verifies that multiple components or systems work together correctly' },
        { label: 'E2E (End-to-End)', language: 'javascript', code: `cy.visit('/'); cy.get('input').type('user'); cy.get('button').click();`, note: 'Tests the application from a user perspective; slow and expensive' },
        { label: 'Static Analysis', language: 'text', code: `ESLint, TypeScript, Prettier`, note: 'The base of the pyramid - catches syntax and logical errors instantly' }
      ]
    },
    {
      title: 'Jest Basics',
      items: [
        { label: 'Basic Test', language: 'javascript', code: `test('description', () => {\n  // Arrange, Act, Assert\n});` },
        { label: 'Describe Blocks', language: 'javascript', code: `describe('math module', () => {\n  test('adds', () => {\n    expect(add(1, 2)).toBe(3)\n  })\n  test('subtracts', () => {\n    expect(sub(5, 2)).toBe(3)\n  })\n})`, note: 'Groups related tests for better reporting and lifecycle management' },
        { label: 'Lifecycles', language: 'javascript', code: `let db\nbeforeAll(async () => { db = await connect() })     // once, first\nbeforeEach(async () => { await db.clear() })        // before every test\nafterEach(() => { vi.restoreAllMocks() })           // after every test\nafterAll(async () => { await db.close() })          // once, last`, note: 'Setup and teardown logic for each test or the whole suite' },
        { label: 'Skipping & Focusing', language: 'javascript', code: `test.only('...', () => {});   // run ONLY this test\ntest.skip('...', () => {});   // skip this test` }
      ]
    },
    {
      title: 'Jest Matchers',
      items: [
        { label: 'Equality', language: 'javascript', code: `expect(v).toBe(42);         // partial equality (===)\nexpect(obj).toEqual({ a: 1 }); // deep equality` },
        { label: 'Truthiness', language: 'javascript', code: `expect(v).toBeNull();\nexpect(v).toBeDefined();\nexpect(v).toBeTruthy();\nexpect(v).toBeFalsy();` },
        { label: 'Numbers & Strings', language: 'javascript', code: `expect(v).toBeGreaterThan(10);\nexpect(v).toMatch(/regex/);\nexpect(arr).toContain('item');` },
        { label: 'Exceptions', language: 'javascript', code: `expect(() => call()).toThrow();`, note: 'The function must be wrapped in a closure to catch the error' }
      ]
    },
    {
      title: 'Mocking & Spies',
      items: [
        { label: 'Mock Function', language: 'javascript', code: `const mockFn = jest.fn();\nmockFn.mockReturnValue(42);\nmockFn.mockResolvedValue('ok');`, note: 'Creates a fake function that tracks calls' },
        { label: 'Mock Module', language: 'javascript', code: `jest.mock('axios');\naxios.get.mockResolvedValue({ data: {} });`, note: 'Replaces an entire module with mocks (useful for APIs)' },
        { label: 'SpyOn', language: 'javascript', code: `const spy = jest.spyOn(console, 'log').mockImplementation(() => {});`, note: 'Wraps an existing method while keeping the original behavior unless mocked' },
        { label: 'Assertions for Mocks', language: 'javascript', code: `expect(mockFn).toHaveBeenCalled();\nexpect(mockFn).toHaveBeenCalledWith(arg1);\nexpect(mockFn).toHaveBeenCalledTimes(2);` }
      ]
    },
    {
      title: 'React Testing Library',
      items: [
        { label: 'Rendering', language: 'jsx', code: `render(<Button>Click</Button>);\nconst btn = screen.getByRole('button');`, note: 'Renders the component into a virtual DOM (JSDOM)' },
        { label: 'Querying', language: 'jsx', code: `getByRole('button')      // Throws if not found\nqueryByText('Log out')   // returns null if not found\nfindByLabelText('User') // returns Promise (async)` },
        { label: 'Events', language: 'jsx', code: `fireEvent.click(btn);\n// Recommended (use-event package)\nawait user.type(input, 'hello');`, note: 'Use user-event for more realistic event simulation' },
        { label: 'Waiting (Async)', language: 'jsx', code: `await waitFor(() => expect(screen.getByText('Done')).toBeInTheDocument());` }
      ]
    },
    {
      title: 'Cypress E2E',
      items: [
        { label: 'Basic Commands', language: 'javascript', code: `cy.visit('/'); cy.url().should('include', '/home');\ncy.get('.btn').click();` },
        { label: 'Interacting with Inputs', language: 'javascript', code: `cy.get('input[name=user]').type('admin');\ncy.get('select').select('Value');\ncy.get('[type="checkbox"]').check();` },
        { label: 'Assertions', language: 'javascript', code: `cy.get('h1').should('have.text', 'Welcome');\ncy.get('li').should('have.length', 3);\ncy.get('.error').should('not.be.visible');` },
        { label: 'Custom Commands', language: 'javascript', code: `// cypress/support/commands.js\nCypress.Commands.add('login', (email, password) => {\n  cy.session(email, () => {          // remembered between tests\n    cy.visit('/login')\n    cy.get('[name=email]').type(email)\n    cy.get('[name=password]').type(password)\n    cy.contains('button', 'Log in').click()\n    cy.url().should('include', '/dashboard')\n  })\n})\n\n// In a test\ncy.login('ada@example.com', 'test-password')` }
      ]
    },
    {
      title: 'TDD vs BDD',
      items: [
        { label: 'TDD (Test-Driven)', language: 'text', code: `1. Red (Write failing test)\n2. Green (Write code to pass)\n3. Refactor (Improve code)`, note: 'Focuses on implementation specifics' },
        { label: 'BDD (Behavior-Driven)', language: 'text', code: `Given [Context]\nWhen [Action]\nThen [Outcome]`, note: 'Focuses on user behavior and features; often uses Cucumber/Gherkin' }
      ]
    },
    {
      title: 'General Concepts',
      items: [
        { label: 'Code Coverage', language: 'text', code: `Statement, Branch, Function, and Line coverage`, note: 'High coverage does not guarantee high quality; test logic, not lines' },
        { label: 'Mocks vs Stubs', language: 'text', code: `Stub: Returns specific data\nMock: Tracks how it was called\nSpy: Wrapper around real object` },
        { label: 'Snapshots', language: 'javascript', code: `expect(tree).toMatchSnapshot();`, note: 'Catch unintended UI changes - review diffs carefully!' }
      ]
    },
    {
      title: 'Vitest & Modern Runners',
      items: [
        { label: 'Vitest', language: 'javascript', code: `import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'\n\ndescribe('cart', () => {\n  beforeEach(() => vi.useFakeTimers())\n  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })\n\n  it('expires after an hour', () => {\n    const cart = createCart()\n    vi.advanceTimersByTime(3_600_000)\n    expect(cart.expired).toBe(true)\n  })\n})` },
        { label: 'Table tests', language: 'javascript', code: `it.each([\n  [0, 'free'],\n  [9.99, '$9.99'],\n])('formats %d as %s', (price, text) => {\n  expect(format(price)).toBe(text)\n})` },
        { label: 'Commands', language: 'bash', code: `npx vitest                  # watch mode\nnpx vitest run              # once, for CI\nnpx vitest run cart         # files whose path contains "cart"\nnpx vitest -t "expires"     # tests whose name matches\nnpx vitest run --coverage` },
      ]
    },
    {
      title: 'Playwright',
      items: [
        { label: 'Browser test', language: 'javascript', code: `import { expect, test } from '@playwright/test'\n\ntest('user can log in', async ({ page }) => {\n  await page.goto('/login')\n  await page.getByLabel('Email').fill('ada@example.com')\n  await page.getByRole('button', { name: 'Sign in' }).click()\n  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()\n})` },
        { label: 'Mock the network', language: 'javascript', code: `await page.route('**/api/users', route => route.fulfill({ json: [{ id: 1, name: 'Ada' }] }))\nawait page.route('**/*.png', route => route.abort())` },
        { label: 'Debug', language: 'bash', code: `npx playwright test --ui           # time-travel through each step\nnpx playwright test --debug\nnpx playwright codegen localhost:3000   # record clicks as code\nnpx playwright show-report` },
      ]
    },
    {
      title: 'Pytest',
      items: [
        { label: 'Tests and fixtures', language: 'python', code: `import pytest\n\n@pytest.fixture\ndef db():\n    conn = connect(":memory:")\n    yield conn                 # the test runs here\n    conn.close()\n\ndef test_insert(db):\n    db.insert("ada")\n    assert db.count() == 1\n\n@pytest.mark.parametrize("n, expected", [(1, 1), (5, 120)])\ndef test_factorial(n, expected):\n    assert factorial(n) == expected\n\ndef test_rejects_negative():\n    with pytest.raises(ValueError, match="negative"):\n        factorial(-1)` },
        { label: 'Patching', language: 'python', code: `from unittest.mock import patch\n\ndef test_sends_email():\n    with patch("app.signup.send_email") as send:   # patch where it is used\n        signup("ada@example.com")\n    send.assert_called_once_with("ada@example.com")` },
      ]
    },
    {
      title: 'What Makes a Good Test',
      items: [
        { label: 'Arrange, act, assert', language: 'javascript', code: `it('applies the discount to the total', () => {\n  const cart = new Cart([{ price: 100 }])   // arrange\n  cart.applyCode('TEN')                     // act\n  expect(cart.total).toBe(90)               // assert\n})` },
        { label: 'Edge cases to try', language: 'text', code: `Empty:      '', [], {}, null, undefined, 0\nEdges:      first, last, exactly at the limit, one past it\nSize:       one item, very many items, very long text\nText:       emoji, accents, right-to-left, quotes, leading spaces\nTime:       time zones, daylight saving changes, 29 February\nFailure:    timeout, 500 response, no permission, disk full\nTwice:      double click, retry, two users at once` },
        { label: 'Flaky test causes', language: 'text', code: `Fixed sleeps            -> wait for a condition instead\nShared state            -> fresh data for each test\nTest order              -> run in random order to expose it\nReal time or random     -> fake the clock, fix the seed\nReal network            -> stub it at the edge` },
      ]
    },
  ]
}

export default testing
