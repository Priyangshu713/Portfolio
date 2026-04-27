import { supabase } from './supabaseClient';
import { projects as initialProjects } from '../data/projects';
import { blogs as initialBlogs } from '../data/blogs';
import { courses as initialCourses } from '../data/courses';
import { achievements as initialAchievements } from '../data/achievements';
import { skillCategories as initialSkillCategories } from '../data/skills';
import { researchPapers as initialResearchPapers } from '../data/research';
import { Blog } from '../types';

// Convert Blog to DB row format (camelCase → snake_case)
const blogToRow = (blog: Blog) => ({
    title: blog.title,
    excerpt: blog.excerpt,
    content_sections: blog.contentSections,
    cover_image: blog.coverImage,
    category: blog.category,
    tags: blog.tags,
    published_at: blog.publishedAt,
    read_time: blog.readTime,
    external_url: blog.externalUrl || null,
    featured: blog.featured || false,
    is_visible: true,
    author: blog.author,
});

// Convert Project to DB row format
const projectToRow = (project: typeof initialProjects[0]) => ({
    title: project.title,
    description: project.description,
    image: project.image,
    tags: project.tags,
    link: project.link,
    github: project.github,
    impact: project.impact || null,
    metrics: project.metrics || [],
    featured: project.featured || false,
    badge: project.badge || null,
    is_visible: true,
});

export interface SeedResult {
    projects: { success: boolean; count: number; error?: string };
    blogs: { success: boolean; count: number; error?: string };
    storyItems: { success: boolean; count: number; error?: string };
    skills: { success: boolean; count: number; error?: string };
    research: { success: boolean; count: number; error?: string };
    stats: { success: boolean; count: number; error?: string };
}

export const seedDatabase = async (): Promise<SeedResult> => {
    const result: SeedResult = {
        projects: { success: false, count: 0 },
        blogs: { success: false, count: 0 },
        storyItems: { success: false, count: 0 },
        skills: { success: false, count: 0 },
        research: { success: false, count: 0 },
        stats: { success: false, count: 0 },
    };

    // Seed projects
    try {
        const { data: existingProjects } = await supabase
            .from('projects')
            .select('id')
            .limit(1);

        if (existingProjects && existingProjects.length > 0) {
            result.projects = { success: true, count: 0, error: 'Projects already exist — skipped' };
        } else {
            const rows = initialProjects.map(projectToRow);
            const { data, error } = await supabase
                .from('projects')
                .insert(rows)
                .select('id');

            if (error) {
                result.projects = { success: false, count: 0, error: error.message };
            } else {
                result.projects = { success: true, count: data?.length || 0 };
            }
        }
    } catch (err) {
        result.projects = { success: false, count: 0, error: String(err) };
    }

    // Seed blogs
    try {
        const { data: existingBlogs } = await supabase
            .from('blogs')
            .select('id')
            .limit(1);

        if (existingBlogs && existingBlogs.length > 0) {
            result.blogs = { success: true, count: 0, error: 'Blogs already exist — skipped' };
        } else {
            const rows = initialBlogs.map(blogToRow);
            const { data, error } = await supabase
                .from('blogs')
                .insert(rows)
                .select('id');

            if (error) {
                result.blogs = { success: false, count: 0, error: error.message };
            } else {
                result.blogs = { success: true, count: data?.length || 0 };
            }
        }
    } catch (err) {
        result.blogs = { success: false, count: 0, error: String(err) };
    }

    // Seed story items (journey + courses + achievements)
    try {
        const { data: existingStory } = await supabase
            .from('story_items')
            .select('id')
            .limit(1);

        if (existingStory && existingStory.length > 0) {
            result.storyItems = { success: true, count: 0, error: 'Story items already exist — skipped' };
        } else {
            // Journey items (hardcoded in About.tsx)
            const journeyRows = [
                {
                    type: 'journey', title: 'Bachelor of Computer Applications (BCA)',
                    subtitle: 'Global Institute of Science and Technology', year: '2022 - 2025',
                    description: 'Focusing on Data Analytics and Business Intelligence for Decision Making.',
                    icon: 'book', certificate: 'pending', sort_order: 0, is_visible: true,
                },
                {
                    type: 'journey', title: 'Machine Learning Intern',
                    subtitle: 'Euphoia GenX', year: 'Jul 2024 - Aug 2024',
                    description: 'Developed Machine Learning models for Diabetes Prediction, achieving 97% accuracy.',
                    icon: 'award', certificate: '/certificates/internship.jpg', sort_order: 1, is_visible: true,
                },
                {
                    type: 'journey', title: 'High School',
                    subtitle: 'Science Academy', year: '2014 - 2022',
                    description: "I'm a science student specializing in computer science. I'm currently pursuing my degree while building practical skills through projects and internship.",
                    icon: 'graduation', certificate: '/certificates/12th_certificate.jpg', sort_order: 2, is_visible: true,
                },
            ];

            // Course items
            const courseRows = initialCourses.map((c, i) => ({
                type: 'course', title: c.title, subtitle: c.platform,
                year: c.year, description: c.description, icon: c.icon,
                certificate: c.certificate, sort_order: i, is_visible: true,
            }));

            // Achievement items
            const achievementRows = initialAchievements.map((a, i) => ({
                type: 'achievement', title: a.title, subtitle: a.platform,
                year: a.year, description: a.description, icon: a.icon,
                certificate: a.certificate || null, sort_order: i, is_visible: true,
            }));

            const allRows = [...journeyRows, ...courseRows, ...achievementRows];
            const { data, error } = await supabase
                .from('story_items')
                .insert(allRows)
                .select('id');

            if (error) {
                result.storyItems = { success: false, count: 0, error: error.message };
            } else {
                result.storyItems = { success: true, count: data?.length || 0 };
            }
        }
    } catch (err) {
        result.storyItems = { success: false, count: 0, error: String(err) };
    }

    // Seed skills
    try {
        const { data: existingCats } = await supabase
            .from('skill_categories')
            .select('id')
            .limit(1);

        if (existingCats && existingCats.length > 0) {
            result.skills = { success: true, count: 0, error: 'Skills already exist — skipped' };
        } else {
            let totalSkills = 0;
            for (let ci = 0; ci < initialSkillCategories.length; ci++) {
                const cat = initialSkillCategories[ci];
                const { data: catData, error: catErr } = await supabase
                    .from('skill_categories')
                    .insert({ name: cat.name, sort_order: ci, is_visible: true })
                    .select('id')
                    .single();

                if (catErr || !catData) continue;

                const skillRows = cat.skills.map((s, si) => ({
                    category_id: catData.id,
                    name: s.name,
                    icon: s.icon || 'code',
                    level: s.level,
                    sort_order: si,
                    is_visible: true,
                }));

                const { data: skillData } = await supabase
                    .from('skills')
                    .insert(skillRows)
                    .select('id');

                totalSkills += skillData?.length || 0;
            }
            result.skills = { success: true, count: totalSkills };
        }
    } catch (err) {
        result.skills = { success: false, count: 0, error: String(err) };
    }

    // Seed research papers
    try {
        const { data: existingPapers } = await supabase
            .from('research_papers')
            .select('id')
            .limit(1);

        if (existingPapers && existingPapers.length > 0) {
            result.research = { success: true, count: 0, error: 'Research papers already exist — skipped' };
        } else {
            const rows = initialResearchPapers.map((p, i) => ({
                title: p.title,
                journal: p.journal,
                status: p.status,
                abstract: p.abstract,
                authors: p.authors,
                year: p.year,
                figures: p.figures,
                link: p.link || null,
                doi: p.doi || null,
                pdf_download: p.pdfDownload || null,
                problem_statement: p.problemStatement,
                key_contribution: p.keyContribution,
                impact: p.impact,
                tags: p.tags,
                dataset_size: p.datasetSize || null,
                sort_order: i,
                is_visible: true,
            }));

            const { data, error } = await supabase
                .from('research_papers')
                .insert(rows)
                .select('id');

            if (error) {
                result.research = { success: false, count: 0, error: error.message };
            } else {
                result.research = { success: true, count: data?.length || 0 };
            }
        }
    } catch (err) {
        result.research = { success: false, count: 0, error: String(err) };
    }

    // Seed about stats
    try {
        const { data: existingStats } = await supabase
            .from('about_stats')
            .select('id')
            .limit(1);

        if (existingStats && existingStats.length > 0) {
            result.stats = { success: true, count: 0, error: 'Stats already exist — skipped' };
        } else {
            const statsRows = [
                { label: 'Years Coding', value: '3+', sort_order: 0, is_visible: true },
                { label: 'Projects Completed', value: '15+', sort_order: 1, is_visible: true },
                { label: 'Hackathons', value: '5+', sort_order: 2, is_visible: true },
                { label: 'CGPA', value: '8.0', sort_order: 3, is_visible: true },
            ];

            const { data, error } = await supabase
                .from('about_stats')
                .insert(statsRows)
                .select('id');

            if (error) {
                result.stats = { success: false, count: 0, error: error.message };
            } else {
                result.stats = { success: true, count: data?.length || 0 };
            }
        }
    } catch (err) {
        result.stats = { success: false, count: 0, error: String(err) };
    }

    return result;
};

