// Coordinates follow the upright FAA supplement images shipped with Chart107 1.1.
import lessons from '../data/chart107-lessons.json';

export type WebChartLesson = (typeof lessons)[number];
export const CHART107_LESSONS = lessons;
