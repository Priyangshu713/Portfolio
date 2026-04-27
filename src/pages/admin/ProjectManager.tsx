import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, Eye, EyeOff, Plus, ExternalLink, Zap, FolderKanban, ArrowUp, ArrowDown } from 'lucide-react';
import { Project } from '../../types';
import { getProjects, deleteProject, toggleProjectVisibility, updateProjectOrder } from '../../lib/projectStorage';

const ProjectManager: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState<number | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetch = async () => {
            const data = await getProjects();
            setProjects(data);
            setLoading(false);
        };
        fetch();
    }, []);

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this project? This cannot be undone.')) {
            await deleteProject(id);
            setProjects(await getProjects());
        }
    };

    const handleToggleVisibility = async (project: Project) => {
        setToggling(project.id);
        const newVisibility = project.isVisible === false ? true : false;
        const success = await toggleProjectVisibility(project.id, newVisibility);
        if (success) {
            setProjects(projects.map(p =>
                p.id === project.id ? { ...p, isVisible: newVisibility } : p
            ));
        }
        setToggling(null);
    };

    const handleMove = async (index: number, direction: 'up' | 'down') => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === projects.length - 1) return;

        const newIndex = direction === 'up' ? index - 1 : index + 1;
        const newProjects = [...projects];
        
        // Swap in array
        const temp = newProjects[index];
        newProjects[index] = newProjects[newIndex];
        newProjects[newIndex] = temp;
        
        // Rebuild displayOrder based on strict array index
        const updatedProjects = newProjects.map((p, i) => ({ ...p, displayOrder: i }));
        setProjects(updatedProjects);

        // Persist the exact sequence for all
        Promise.all(updatedProjects.map((p, i) => updateProjectOrder(p.id, i)));
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading projects...</div>;

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
                    <p className="text-gray-500 mt-2">Manage your portfolio projects (stored locally in your browser)</p>
                </div>
                <Link
                    to="/admin/projects/new"
                    className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all"
                >
                    <Plus size={20} />
                    Add Project
                </Link>
            </div>

            <div className="grid gap-6">
                {projects.map((project, idx) => (
                    <motion.div
                        key={project.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`bg-white rounded-2xl p-6 shadow-sm border transition-all ${project.isVisible === false
                            ? 'border-orange-200 bg-orange-50/50 opacity-70'
                            : 'border-gray-100'
                            }`}
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                            {/* Cover Image */}
                            <div className={`w-full sm:w-32 h-32 sm:h-24 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 ${project.isVisible === false ? 'grayscale' : ''}`}>
                                <img
                                    src={project.image}
                                    alt={project.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2 flex-wrap">
                                    {project.featured && (
                                        <span className="text-xs font-semibold text-purple-600 flex items-center gap-1">
                                            ✨ Featured
                                        </span>
                                    )}
                                    {project.badge && (
                                        <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                                            {project.badge}
                                        </span>
                                    )}
                                    {project.isVisible === false && (
                                        <span className="text-xs font-semibold text-orange-600 flex items-center gap-1 bg-orange-100 px-2 py-0.5 rounded-full">
                                            🔒 Hidden
                                        </span>
                                    )}
                                    {project.impact && (
                                        <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                            <Zap size={12} />
                                            {project.impact}
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 line-clamp-1">{project.title}</h3>
                                <p className="text-gray-500 text-sm line-clamp-1">{project.description}</p>

                                <div className="flex items-center gap-2 mt-3 flex-wrap">
                                    {project.tags.slice(0, 4).map(tag => (
                                        <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">
                                            {tag}
                                        </span>
                                    ))}
                                    {project.tags.length > 4 && (
                                        <span className="text-xs text-gray-400">+{project.tags.length - 4} more</span>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 flex-shrink-0 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                                
                                {/* Reordering Controls */}
                                <div className="flex flex-col gap-1 mr-2 bg-gray-50 rounded-lg p-1">
                                    <button
                                        onClick={() => handleMove(idx, 'up')}
                                        disabled={idx === 0}
                                        className={`p-1.5 rounded-md transition-colors ${idx === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-900'}`}
                                        title="Move Up"
                                    >
                                        <ArrowUp size={16} strokeWidth={2.5} />
                                    </button>
                                    <button
                                        onClick={() => handleMove(idx, 'down')}
                                        disabled={idx === projects.length - 1}
                                        className={`p-1.5 rounded-md transition-colors ${idx === projects.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-900'}`}
                                        title="Move Down"
                                    >
                                        <ArrowDown size={16} strokeWidth={2.5} />
                                    </button>
                                </div>

                                <a
                                    href={project.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-3 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                                    title="View Live"
                                >
                                    <ExternalLink size={20} />
                                </a>
                                <button
                                    onClick={() => handleToggleVisibility(project)}
                                    disabled={toggling === project.id}
                                    className={`p-3 rounded-lg transition-all ${project.isVisible === false
                                        ? 'text-orange-500 bg-orange-50 hover:bg-orange-100'
                                        : 'text-green-500 bg-green-50 hover:bg-green-100'
                                        } ${toggling === project.id ? 'opacity-50 cursor-wait' : ''}`}
                                    title={project.isVisible === false ? 'Show on Portfolio' : 'Hide from Portfolio'}
                                >
                                    {project.isVisible === false ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                                <button
                                    onClick={() => navigate(`/admin/projects/edit/${project.id}`)}
                                    className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                    title="Edit Project"
                                >
                                    <Edit2 size={20} />
                                </button>
                                <button
                                    onClick={() => handleDelete(project.id)}
                                    className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    title="Delete Project"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}

                {projects.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                        <FolderKanban size={48} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 mb-4">No projects yet</p>
                        <Link
                            to="/admin/projects/new"
                            className="text-primary-600 font-medium hover:underline"
                        >
                            Add your first project
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectManager;
