import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'taskmanager_tasks_v1';

// ─── Config ──────────────────────────────────────────────────────────────────
export const STATUS_CONFIG: Record<
	TaskManager.TStatus,
	{ label: string; color: string; bg: string; icon: string; order: number }
> = {
	todo: { label: 'Cần làm', color: '#94a3b8', bg: '#1e293b', icon: '📋', order: 0 },
	in_progress: { label: 'Đang làm', color: '#38bdf8', bg: '#0c1a2e', icon: '⚡', order: 1 },
	done: { label: 'Hoàn thành', color: '#34d399', bg: '#0a1f17', icon: '✅', order: 2 },
};

export const PRIORITY_CONFIG: Record<
	TaskManager.TPriority,
	{ label: string; color: string; bg: string; dot: string }
> = {
	high: { label: 'Cao', color: '#f87171', bg: '#2d1515', dot: '🔴' },
	medium: { label: 'Trung bình', color: '#fbbf24', bg: '#2d2215', dot: '🟡' },
	low: { label: 'Thấp', color: '#34d399', bg: '#0f2318', dot: '🟢' },
};

// ─── Mock seed data ───────────────────────────────────────────────────────────
const generateMockTasks = (): TaskManager.ITask[] => {
	const now = new Date();
	const future = (days: number) =>
		new Date(now.getTime() + days * 86400000).toISOString().split('T')[0];
	const past = (days: number) =>
		new Date(now.getTime() - days * 86400000).toISOString().split('T')[0];

	return [
		{
			id: 'task_001',
			name: 'Thiết kế UI cho trang Dashboard',
			description: 'Tạo wireframe và mockup cho trang dashboard chính, bao gồm các biểu đồ thống kê và card tóm tắt.',
			deadline: future(3),
			priority: 'high',
			status: 'todo',
			tags: ['Design', 'UI/UX'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_002',
			name: 'Viết unit test cho auth module',
			description: 'Bao gồm test cases cho login, logout, refresh token và permission checking.',
			deadline: future(5),
			priority: 'high',
			status: 'todo',
			tags: ['Testing', 'Backend'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_003',
			name: 'Tối ưu database query',
			description: 'Review và tối ưu các query chậm trong module báo cáo. Target: < 200ms response time.',
			deadline: future(7),
			priority: 'medium',
			status: 'todo',
			tags: ['Database', 'Performance'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_004',
			name: 'Implement Kanban drag & drop',
			description: 'Sử dụng react-beautiful-dnd để cho phép kéo thả task giữa các cột trạng thái.',
			deadline: future(2),
			priority: 'high',
			status: 'in_progress',
			tags: ['Frontend', 'React'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_005',
			name: 'Code review PR #47 - User Management',
			description: 'Review pull request của team về module quản lý người dùng, kiểm tra security và code quality.',
			deadline: future(1),
			priority: 'medium',
			status: 'in_progress',
			tags: ['Code Review'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_006',
			name: 'Cập nhật tài liệu API',
			description: 'Cập nhật Swagger docs cho các endpoint mới được thêm trong sprint này.',
			deadline: future(4),
			priority: 'low',
			status: 'in_progress',
			tags: ['Documentation', 'API'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_007',
			name: 'Setup CI/CD pipeline',
			description: 'Cấu hình GitHub Actions cho auto build, test và deploy lên staging environment.',
			deadline: past(2),
			priority: 'high',
			status: 'done',
			tags: ['DevOps', 'CI/CD'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_008',
			name: 'Migrate database to PostgreSQL 15',
			description: 'Nâng cấp từ PostgreSQL 12 lên 15, cập nhật các deprecated features.',
			deadline: past(5),
			priority: 'medium',
			status: 'done',
			tags: ['Database', 'Infrastructure'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_009',
			name: 'Fix lỗi pagination trên mobile',
			description: 'Pagination bị vỡ layout trên màn hình < 375px. Cần fix responsive.',
			deadline: past(1),
			priority: 'medium',
			status: 'done',
			tags: ['Bug Fix', 'Mobile'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: 'task_010',
			name: 'Nghiên cứu WebSocket cho real-time notifications',
			description: 'POC implementation cho hệ thống thông báo real-time sử dụng Socket.io.',
			deadline: future(10),
			priority: 'low',
			status: 'todo',
			tags: ['Research', 'Backend'],
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
	];
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const loadFromStorage = (): TaskManager.ITask[] => {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return generateMockTasks();
		return JSON.parse(raw);
	} catch {
		return generateMockTasks();
	}
};

const saveToStorage = (tasks: TaskManager.ITask[]) => {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
	} catch {
		// silent
	}
};

export const isOverdue = (task: TaskManager.ITask): boolean => {
	if (task.status === 'done') return false;
	return new Date(task.deadline) < new Date(new Date().toDateString());
};

// ─── Model ────────────────────────────────────────────────────────────────────
export default () => {
	const [tasks, setTasks] = useState<TaskManager.ITask[]>(() => loadFromStorage());
	const [visibleForm, setVisibleForm] = useState(false);
	const [editingTask, setEditingTask] = useState<TaskManager.ITask | undefined>();

	// Auto-save to localStorage whenever tasks change
	useEffect(() => {
		saveToStorage(tasks);
	}, [tasks]);

	// ── CRUD ──
	const addTask = useCallback(
		(data: Omit<TaskManager.ITask, 'id' | 'createdAt' | 'updatedAt'>) => {
			const newTask: TaskManager.ITask = {
				...data,
				id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
			};
			setTasks((prev) => [newTask, ...prev]);
			return newTask;
		},
		[],
	);

	const updateTask = useCallback((id: string, updates: Partial<TaskManager.ITask>) => {
		setTasks((prev) =>
			prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t)),
		);
	}, []);

	const deleteTask = useCallback((id: string) => {
		setTasks((prev) => prev.filter((t) => t.id !== id));
	}, []);

	const moveTask = useCallback((taskId: string, newStatus: TaskManager.TStatus) => {
		setTasks((prev) =>
			prev.map((t) =>
				t.id === taskId ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t,
			),
		);
	}, []);

	// Reorder tasks within a column (for DnD)
	const reorderTasks = useCallback((reorderedTasks: TaskManager.ITask[]) => {
		setTasks(reorderedTasks);
	}, []);

	// ── Form helpers ──
	const openCreate = (defaultStatus?: TaskManager.TStatus) => {
		setEditingTask(
			defaultStatus
				? ({ status: defaultStatus } as any)
				: undefined,
		);
		setVisibleForm(true);
	};

	const openEdit = (task: TaskManager.ITask) => {
		setEditingTask(task);
		setVisibleForm(true);
	};

	const closeForm = () => {
		setVisibleForm(false);
		setEditingTask(undefined);
	};

	// ── Computed ──
	const totalTasks = tasks.length;
	const doneTasks = tasks.filter((t) => t.status === 'done').length;
	const overdueTasks = tasks.filter(isOverdue).length;
	const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
	const todoTasks = tasks.filter((t) => t.status === 'todo').length;

	const getTasksByStatus = (status: TaskManager.TStatus) =>
		tasks.filter((t) => t.status === status);

	// All unique tags
	const allTags = Array.from(new Set(tasks.flatMap((t) => t.tags))).sort();

	return {
		tasks,
		setTasks,
		visibleForm,
		editingTask,
		addTask,
		updateTask,
		deleteTask,
		moveTask,
		reorderTasks,
		openCreate,
		openEdit,
		closeForm,
		totalTasks,
		doneTasks,
		overdueTasks,
		inProgressTasks,
		todoTasks,
		getTasksByStatus,
		allTags,
	};
};
