import { describe, expect, it } from 'vitest';
import { ABOUT_DATA, CONTACT_INFO, EDUCATION_DATA, EXPERIENCE_DATA, PROJECTS_DATA, SKILLS_DATA, SOCIAL_LINKS } from '../../src/data/portfolioData';

// Guards against accidentally losing original portfolio content during redesigns.
describe('portfolio content integrity', () => {
  it('keeps all 12 projects with unique ids and https links', () => {
    expect(PROJECTS_DATA).toHaveLength(12);
    expect(new Set(PROJECTS_DATA.map((p) => p.id)).size).toBe(12);
    for (const p of PROJECTS_DATA) {
      for (const url of [p.githubUrl, p.liveUrl].filter(Boolean)) expect(url).toMatch(/^https:\/\//);
    }
  });
  it('has exactly 5 ranked featured projects', () => {
    const f = PROJECTS_DATA.filter((p) => p.featured).map((p) => p.featuredRank).sort();
    expect(f).toEqual([1, 2, 3, 4, 5]);
  });
  it('keeps both Posidex roles, 3 education entries and 6 skill groups', () => {
    expect(EXPERIENCE_DATA.map((e) => e.company)).toEqual(['Posidex Technologies', 'Posidex Technologies']);
    expect(EDUCATION_DATA.map((e) => e.grade)).toEqual(['8.05', '9.46', '10.0']);
    expect(SKILLS_DATA).toHaveLength(6);
  });
  it('only exposes social links that point to real https profiles', () => {
    const live = SOCIAL_LINKS.filter((s) => s.url);
    expect(live.map((s) => s.id)).toEqual(['youtube', 'instagram', 'x', 'linkedin', 'facebook', 'threads', 'whatsapp', 'telegram', 'github']);
    live.forEach((s) => expect(s.url).toMatch(/^https:\/\/((www\.)?(youtube|instagram|x|linkedin|facebook|threads|whatsapp|github)\.com|t\.me)\//));
    expect(CONTACT_INFO.email).toMatch(/@/);
  });
  it('the "Projects shipped" stat matches the real project count', () => {
    expect(ABOUT_DATA.stats.find((st) => st.label === 'Projects shipped')?.value).toBe(PROJECTS_DATA.length);
  });
});
