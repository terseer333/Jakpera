import journey from '@content/journey.json';
import learningLog from '@content/learning-log.json';
import projects from '@content/projects.json';
import site from '@content/site.json';
import skills from '@content/skills.json';

export { journey, learningLog, projects, site, skills };

export function isTodoValue(value) {
  return typeof value !== 'string' || value.trim().length === 0 || value.trim().startsWith('TODO');
}

export function isValidUrl(value) {
  if (isTodoValue(value)) return false;
  return value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/');
}

export function sortProjects(list) {
  return [...list].sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) {
      return a.featured ? -1 : 1;
    }
    if ((a.order ?? 999) !== (b.order ?? 999)) {
      return (a.order ?? 999) - (b.order ?? 999);
    }
    return (b.year ?? 0) - (a.year ?? 0);
  });
}
