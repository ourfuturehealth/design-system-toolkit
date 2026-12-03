const { getHTMLCode } = require('../../../site/views/_data/helpers');

beforeEach(() => {
  document.body.innerHTML = getHTMLCode('tests/fixtures/button/variants.njk');
});

test('button and anchor render one decorative trailing shared icon when requested', () => {
  const plain = document.querySelector('#plain');
  expect(plain.querySelector('svg')).toBeNull();
  expect(plain.textContent.trim()).toBe('Continue');
  expect(document.querySelector('#empty-icon svg')).toBeNull();

  for (const [id, name] of [
    ['with-icon', 'Search'],
    ['mixed-label', 'ArrowCircleRightColour'],
    ['link', 'InfoOutline'],
  ]) {
    const control = document.querySelector(`#${id}`);
    const icon = control.querySelector('svg');
    expect(icon.classList.contains('ofh-icon--responsive-32')).toBe(true);
    expect(icon.classList.contains(`ofh-icon--${name}`)).toBe(true);
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.getAttribute('focusable')).toBe('false');
    expect(icon.querySelector('use').getAttribute('href')).toBe(`/assets/icons/icon-sprite.svg#ofh-icon-${name}`);
    expect(control.querySelector('.ofh-button__label').nextElementSibling).toBe(icon);
  }
  expect(document.querySelector('#mixed-label .ofh-button__label strong').textContent).toBe('and');
  expect(document.querySelector('#mixed-label').querySelectorAll('.ofh-button__label')).toHaveLength(1);
});

test('destructive styling preserves native types, disabled state, link and input semantics', () => {
  const destructive = document.querySelector('#destructive');
  expect(destructive.tagName).toBe('BUTTON');
  expect(destructive.classList.contains('ofh-button--destructive')).toBe(true);
  expect(destructive.type).toBe('reset');
  expect(destructive.disabled).toBe(true);
  expect(destructive.getAttribute('aria-disabled')).toBe('true');

  const link = document.querySelector('#link');
  expect(link.tagName).toBe('A');
  expect(link.getAttribute('href')).toBe('/next');
  expect(link.getAttribute('rel')).toBe('external noopener noreferrer');
  expect(link.classList.contains('ofh-button--destructive')).toBe(true);

  const input = document.querySelector('#input');
  expect(input.tagName).toBe('INPUT');
  expect(input.type).toBe('submit');
  expect(input.value).toBe('Send');
  expect(input.querySelector('svg')).toBeNull();
  expect(document.querySelector('#disabled-input').disabled).toBe(true);
  expect(document.querySelector('#disabled-input').getAttribute('aria-disabled')).toBe('true');
});
