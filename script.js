document.documentElement.classList.add('js');
const menu = document.querySelector('.menu');
const links = document.querySelector('#nav-links');
function closeMenu() {
  links.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
links.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
if ('IntersectionObserver' in window) {
  const navLinks = Array.from(links.querySelectorAll('a'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      }
    });
  }, { rootMargin: '-15% 0px -60% 0px' });
  document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
}

class Project {
  #tags;

  constructor(card) {
    this.card = card;
    this.#tags = [...card.querySelectorAll('.tags span')].map(tag => tag.textContent.trim());
  }

  get tags() {
    return [...this.#tags];
  }

  matches(tag) {
    return tag === '' || this.#tags.includes(tag);
  }
}

class ProjectCatalog {
  #projects;
  #selectedTag = '';
  #tags;

  constructor(projects) {
    this.#projects = [...projects];
    this.#tags = [...new Set(projects.flatMap(project => project.tags))].filter(Boolean);
  }

  get tags() {
    return [...this.#tags];
  }

  get selectedTag() {
    return this.#selectedTag;
  }

  select(tag) {
    if (tag !== '' && !this.#tags.includes(tag)) return false;
    this.#selectedTag = tag;
    return true;
  }

  getResults() {
    return this.#projects.map(project => ({
      card: project.card,
      visible: project.matches(this.#selectedTag)
    }));
  }
}

class ProjectView {
  constructor(catalog, controls, status) {
    this.catalog = catalog;
    this.controls = controls;
    this.status = status;
    this.buttons = new Map();
  }

  start() {
    for (const tag of ['', ...this.catalog.tags]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = tag || '전체';
      button.addEventListener('click', () => this.apply(tag));
      this.controls.append(button);
      this.buttons.set(tag, button);
    }
    this.controls.hidden = false;
    this.status.hidden = false;
    this.apply('');
  }

  apply(tag) {
    if (!this.catalog.select(tag)) return;
    let count = 0;
    for (const { card, visible } of this.catalog.getResults()) {
      card.hidden = !visible;
      if (visible) count++;
    }
    for (const [value, button] of this.buttons) {
      button.setAttribute('aria-pressed', String(value === this.catalog.selectedTag));
    }
    this.status.textContent = count ? `프로젝트 ${count}개` : '표시할 프로젝트가 없습니다.';
  }
}

const projectSection = document.querySelector('#projects');
const projects = [...projectSection.querySelectorAll('.project-grid > .project')].map(card => new Project(card));
const projectView = new ProjectView(
  new ProjectCatalog(projects),
  projectSection.querySelector('.project-filters'),
  projectSection.querySelector('.project-result')
);
projectView.start();
