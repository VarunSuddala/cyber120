import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { importCurriculum, parseCurriculum } from '../services/curriculumImport.js';

dotenv.config({ path: new URL('../../../.env', import.meta.url) });

try {
  if (process.argv.includes('--check')) {
    const parsed = await parseCurriculum();
    console.info(`Tracker source is valid: ${JSON.stringify({ roadmapDays: parsed.days.length, weeklyReviews: parsed.reviews.length, labResources: parsed.labs.length, projects: parsed.projects.length, skills: parsed.skills.length, interviewQuestions: parsed.questions.length })}`);
    process.exit(0);
  }
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before importing the tracker.');
  await mongoose.connect(process.env.MONGODB_URI);
  const imported = await importCurriculum();
  console.info(`Imported curriculum version cybertrack-120-v1: ${JSON.stringify(imported)}`);
} catch (error) {
  console.error('Curriculum import failed:', error);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
