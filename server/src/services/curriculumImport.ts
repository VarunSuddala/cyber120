import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  InterviewQuestion, LabResource, ProjectTemplate, RoadmapDay,
  SkillTemplate, WeeklyReviewTemplate,
} from '../models/curriculum.js';

export const CURRICULUM_VERSION = 'cybertrack-120-v1';
const sourcePath = fileURLToPath(new URL('../../../120_day_cybersecurity_tracker.md', import.meta.url));

type TableRow = Record<string, string>;

function sectionBody(markdown: string, title: string): string {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex(line => line.trim() === `## ${title}`);
  if (start < 0) throw new Error(`Required tracker section is missing: ${title}`);
  const nextSection = lines.findIndex((line, index) => index > start && /^##\s/.test(line));
  return lines.slice(start + 1, nextSection < 0 ? undefined : nextSection).join('\n');
}

function cellsFromLine(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|')
    .map(cell => cell.trim().replace(/^`(.*)`$/, '$1').replace(/\\\|/g, '|'));
}

function readTable(markdown: string, section: string, expectedHeaders: string[]): TableRow[] {
  const lines = sectionBody(markdown, section).split(/\r?\n/).filter(line => /^\s*\|/.test(line));
  const headerLine = lines.find(line => !/^\s*\|\s*:?-{3,}/.test(line));
  if (!headerLine) throw new Error(`Table header is missing in tracker section: ${section}`);
  const headers = cellsFromLine(headerLine);
  if (headers.length !== expectedHeaders.length || headers.some((header, index) => header !== expectedHeaders[index])) {
    throw new Error(`Unexpected columns in ${section}. Expected: ${expectedHeaders.join(' | ')}`);
  }
  const dataLines = lines.slice(lines.indexOf(headerLine) + 1).filter(line => !/^\s*\|\s*:?-{3,}/.test(line));
  return dataLines.map((line, index) => {
    const cells = cellsFromLine(line);
    if (cells.length !== headers.length) throw new Error(`Invalid column count in ${section}, data row ${index + 1}`);
    return Object.fromEntries(headers.map((header, cellIndex) => [header, cells[cellIndex]]));
  });
}

function requiredText(row: TableRow, key: string, section: string): string {
  const value = row[key]?.trim();
  if (!value) throw new Error(`Missing ${key} in ${section}`);
  return value;
}

function integer(value: string, context: string): number {
  const parsed = Number(value.trim());
  if (!Number.isInteger(parsed)) throw new Error(`Expected an integer for ${context}; received ${value}`);
  return parsed;
}

export async function parseCurriculum() {
  const markdown = await readFile(sourcePath, 'utf8');
  const plan = readTable(markdown, '120-Day Plan', ['Day', 'Phase', 'Daily Topic', 'What You Must Understand', 'Hands-on Task / Output', 'Weekly Review Due?']);
  if (plan.length !== 120) throw new Error(`Expected 120 roadmap rows; found ${plan.length}`);
  const days = plan.map((row, index) => {
    const dayNumber = integer(requiredText(row, 'Day', '120-Day Plan'), 'roadmap day');
    if (dayNumber !== index + 1) throw new Error(`Roadmap order is invalid at row ${index + 1}; found day ${dayNumber}`);
    return {
      curriculumVersion: CURRICULUM_VERSION,
      dayNumber,
      phase: requiredText(row, 'Phase', '120-Day Plan'),
      topic: requiredText(row, 'Daily Topic', '120-Day Plan'),
      objectives: requiredText(row, 'What You Must Understand', '120-Day Plan'),
      handsOnTask: requiredText(row, 'Hands-on Task / Output', '120-Day Plan'),
      weeklyReviewDue: row['Weekly Review Due?'].toLowerCase() === 'yes',
    };
  });

  const reviewRows = readTable(markdown, 'Weekly Reviews', ['Week', 'Days', 'Weekly Theme', 'Assessment / Deliverable', 'Score (%)', 'What Went Well', 'Gaps to Fix', 'Status', 'Applications This Week']);
  const reviews = reviewRows.map(row => ({
    curriculumVersion: CURRICULUM_VERSION,
    weekNumber: integer(requiredText(row, 'Week', 'Weekly Reviews'), 'review week'),
    dayRange: requiredText(row, 'Days', 'Weekly Reviews'),
    theme: requiredText(row, 'Weekly Theme', 'Weekly Reviews'),
    assessment: requiredText(row, 'Assessment / Deliverable', 'Weekly Reviews'),
  }));

  const labRows = readTable(markdown, 'Labs & Resources', ['Date', 'Platform / Tool', 'Room / Lab / Challenge', 'Skill Track', 'URL', 'Key Finding / Notes', 'Status', 'Hours', 'Evidence URL']);
  const labs = labRows.filter(row => row['Platform / Tool'].trim()).map(row => ({
    curriculumVersion: CURRICULUM_VERSION,
    platform: requiredText(row, 'Platform / Tool', 'Labs & Resources'),
    name: requiredText(row, 'Room / Lab / Challenge', 'Labs & Resources'),
    skillTrack: requiredText(row, 'Skill Track', 'Labs & Resources'),
    url: row.URL.trim(),
  }));

  const projectRows = readTable(markdown, 'Projects', ['Project', 'Priority', 'Target Days', 'Scope / Objective', 'Required Deliverables', 'Status', 'GitHub / Evidence URL', 'Next Action']);
  const projects = projectRows.filter(row => row.Project.trim()).map(row => ({
    curriculumVersion: CURRICULUM_VERSION,
    name: requiredText(row, 'Project', 'Projects'),
    priority: requiredText(row, 'Priority', 'Projects'),
    targetDays: requiredText(row, 'Target Days', 'Projects'),
    scope: requiredText(row, 'Scope / Objective', 'Projects'),
    deliverables: requiredText(row, 'Required Deliverables', 'Projects'),
  }));

  const skillRows = readTable(markdown, 'Skills Matrix', ['Skill Area', 'Skill / Tool', 'Target Level (1–5)', 'Current Level (1–5)', 'Evidence / Lab', 'Gap / Next Step', 'Last Reviewed']);
  const skills = skillRows.filter(row => row['Skill / Tool'].trim()).map(row => ({
    curriculumVersion: CURRICULUM_VERSION,
    skillArea: requiredText(row, 'Skill Area', 'Skills Matrix'),
    name: requiredText(row, 'Skill / Tool', 'Skills Matrix'),
    targetLevel: integer(requiredText(row, 'Target Level (1–5)', 'Skills Matrix'), 'target skill level'),
  }));
  if (skills.some(skill => skill.targetLevel < 1 || skill.targetLevel > 5)) throw new Error('Skill target levels must be between 1 and 5');

  const questionRows = readTable(markdown, 'Interview Prep', ['Date', 'Category', 'Question / Scenario', 'My Answer (brief)', 'Confidence (1–5)', 'Needs Revision?', 'Revision Notes']);
  const questions = questionRows.filter(row => row['Question / Scenario'].trim()).map(row => ({
    curriculumVersion: CURRICULUM_VERSION,
    category: requiredText(row, 'Category', 'Interview Prep'),
    question: requiredText(row, 'Question / Scenario', 'Interview Prep'),
  }));

  return { days, reviews, labs, projects, skills, questions };
}

export async function importCurriculum() {
  const { days, reviews, labs, projects, skills, questions } = await parseCurriculum();
  await Promise.all([
    upsert(RoadmapDay, days, item => ({ curriculumVersion: item.curriculumVersion, dayNumber: item.dayNumber })),
    upsert(WeeklyReviewTemplate, reviews, item => ({ curriculumVersion: item.curriculumVersion, weekNumber: item.weekNumber })),
    upsert(LabResource, labs, item => ({ curriculumVersion: item.curriculumVersion, platform: item.platform, name: item.name })),
    upsert(ProjectTemplate, projects, item => ({ curriculumVersion: item.curriculumVersion, name: item.name })),
    upsert(SkillTemplate, skills, item => ({ curriculumVersion: item.curriculumVersion, skillArea: item.skillArea, name: item.name })),
    upsert(InterviewQuestion, questions, item => ({ curriculumVersion: item.curriculumVersion, question: item.question })),
  ]);

  return { roadmapDays: days.length, weeklyReviews: reviews.length, labResources: labs.length, projects: projects.length, skills: skills.length, interviewQuestions: questions.length };
}

async function upsert<T extends Record<string, unknown>>(collection: { bulkWrite: (operations: any[]) => Promise<unknown> }, items: T[], identity: (item: T) => Record<string, unknown>) {
  if (items.length === 0) return;
  await collection.bulkWrite(items.map(item => ({
    updateOne: { filter: identity(item), update: { $set: item }, upsert: true },
  })));
}
