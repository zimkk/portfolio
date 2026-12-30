import data from './career.json';

export type Craft = 'qa' | 'software' | 'ai';
export type Stint = { start: string; end?: string };
export type Job = { org: string; role: string; type: string; craft: Craft; detail: string; stints: Stint[]; current: boolean };

export const CRAFT_LABEL: Record<Craft, string> = { qa: 'Quality', software: 'Software', ai: 'AI' };

type Entry = { org: string; role: string; start: string; end?: string; type: string; craft: string; detail: string };

/** One entry per employer, oldest first. Two stints at the same place become one job. */
export const jobs: Job[] = ([...data.past, ...data.current] as Entry[])
  .sort((a, b) => a.start.localeCompare(b.start))
  .reduce<Job[]>((list, { org, role, type, craft, detail, start, end }) => {
    const known = list.find((job) => job.org === org);
    if (known) known.stints.push({ start, end });
    else list.push({ org, role, type, detail, craft: craft as Craft, stints: [{ start, end }], current: !end });
    return list;
  }, []);

const monthName = (value: string) => {
  const [year, month] = value.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
};

export const period = (job: Job) => job.stints.map(({ start, end }) => `${monthName(start)} to ${end ? monthName(end) : 'now'}`).join(', ');

export const education = data.education;
export const credentials = data.credentials;
