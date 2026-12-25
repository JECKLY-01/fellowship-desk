// Shows the fellowship list on the page.
import { searchFellowships } from './fellowships.js';

const list = document.querySelector('#fellowships');
searchFellowships({}).then(({ results }) => {
  list.replaceChildren(...results.map((f) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = f.official_link;
    link.textContent = f.title;
    link.target = '_blank';
    link.rel = 'noopener';
    const details = document.createElement('div');
    details.textContent = `${f.organisation}. Deadline: ${f.deadline}. Checked: ${f.last_verified}.`;
    item.append(link, details);
    return item;
  }));
}).catch((error) => {
  console.error(error);
  list.textContent = 'The list could not load.';
});
