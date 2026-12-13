/** On topic pages: shows one tab at a time, and on narrow screens one part at a time. */
export function setUpLesson(lesson: HTMLElement): void {
  const press = (buttons: HTMLButtonElement[], pressed: HTMLButtonElement) =>
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === pressed)));

  const views = [...lesson.querySelectorAll<HTMLButtonElement>('.views button')];
  for (const button of views) {
    // Offer only the parts this page has.
    const view = button.textContent!.trim();
    button.hidden = view !== 'Read' && !lesson.querySelector(`[data-part="${view}"]`);
    button.addEventListener('click', () => {
      lesson.dataset.view = view;
      press(views, button);
    });
  }

  const tabs = [...lesson.querySelectorAll<HTMLElement>('section.tab')];
  if (tabs.length > 0) {
    const chooser = document.createElement('div');
    chooser.className = 'chooser';
    chooser.setAttribute('role', 'group');
    chooser.setAttribute('aria-label', 'Choose a tab');
    const choices = tabs.map((tab) => {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.textContent = tab.getAttribute('aria-label');
      choice.addEventListener('click', () => {
        // Stop the tab you are leaving.
        for (const other of tabs) {
          if (other !== tab && other.dataset.state === 'playing') {
            other.querySelector<HTMLButtonElement>('.controls button')!.click();
          }
          other.classList.toggle('current', other === tab);
        }
        press(choices, choice);
      });
      chooser.append(choice);
      return choice;
    });
    tabs[0]!.before(chooser);
    choices[0]!.click();
  }

  lesson.classList.add('enhanced');
}
