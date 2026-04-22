import { useState, useCallback } from 'react';
import lodashDebounce from 'lodash/debounce';

// ─── Types ─────────────────────────────────────────────────────────────────
export interface ITag {
	id: string;
	name: string;
	slug: string;
	color: string;
}

export interface IPost {
	id: string;
	title: string;
	slug: string;
	summary: string;
	content: string; // HTML from TinyMCE
	thumbnail: string;
	tags: string[]; // tag ids
	author: string;
	authorAvatar: string;
	status: 'draft' | 'published';
	views: number;
	createdAt: string;
	updatedAt: string;
}

export interface IAuthorInfo {
	name: string;
	avatar: string;
	bio: string;
	title: string;
	skills: string[];
	social: {
		github?: string;
		linkedin?: string;
		twitter?: string;
		email?: string;
		website?: string;
	};
}

// ─── Mock Author ────────────────────────────────────────────────────────────
export const AUTHOR_INFO: IAuthorInfo = {
	name: 'Nguyễn Minh Tuấn',
	avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
	bio: 'Fullstack Developer với hơn 5 năm kinh nghiệm xây dựng ứng dụng web. Đam mê React, TypeScript và UI/UX design. Tôi chia sẻ kiến thức qua các bài viết kỹ thuật và kinh nghiệm thực tế trong nghề lập trình.',
	title: 'Senior Fullstack Developer',
	skills: ['React', 'TypeScript', 'Node.js', 'GraphQL', 'PostgreSQL', 'Docker', 'AWS', 'UI/UX Design'],
	social: {
		github: 'https://github.com',
		linkedin: 'https://linkedin.com',
		twitter: 'https://twitter.com',
		email: 'mailto:tuannm@example.com',
		website: 'https://example.com',
	},
};

// ─── Mock Tags ──────────────────────────────────────────────────────────────
const MOCK_TAGS: ITag[] = [
	{ id: 't1', name: 'React', slug: 'react', color: '#61dafb' },
	{ id: 't2', name: 'TypeScript', slug: 'typescript', color: '#3178c6' },
	{ id: 't3', name: 'Node.js', slug: 'nodejs', color: '#339933' },
	{ id: 't4', name: 'CSS', slug: 'css', color: '#1572b6' },
	{ id: 't5', name: 'UX/UI', slug: 'ux-ui', color: '#ff7262' },
	{ id: 't6', name: 'DevOps', slug: 'devops', color: '#ee0000' },
	{ id: 't7', name: 'Database', slug: 'database', color: '#336791' },
	{ id: 't8', name: 'Career', slug: 'career', color: '#f59e0b' },
];

// ─── Mock Posts ──────────────────────────────────────────────────────────────
const MOCK_POSTS: IPost[] = [
	{
		id: 'p1',
		title: 'Hiểu sâu về React Hooks — Từ useState đến useReducer',
		slug: 'hieu-sau-react-hooks',
		summary: 'Khám phá cách React Hooks thay đổi cách chúng ta viết component, từ những hook cơ bản nhất đến các pattern nâng cao giúp code sạch và tái sử dụng tốt hơn.',
		content: '<h2>Giới thiệu</h2><p>React Hooks được giới thiệu từ phiên bản 16.8 và đã thay đổi hoàn toàn cách lập trình React...</p><h2>useState</h2><p>Hook cơ bản nhất cho phép thêm state vào functional component...</p><h2>useEffect</h2><p>Quản lý side effects trong component...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
		tags: ['t1', 't2'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 3420,
		createdAt: '2024-03-15T08:00:00.000Z',
		updatedAt: '2024-03-15T08:00:00.000Z',
	},
	{
		id: 'p2',
		title: 'TypeScript 5.0: Những tính năng mới bạn cần biết',
		slug: 'typescript-5-tinh-nang-moi',
		summary: 'TypeScript 5.0 mang đến nhiều cải tiến đáng kể về hiệu suất và cú pháp. Cùng khám phá các decorator mới, const type parameters và nhiều hơn nữa.',
		content: '<h2>TypeScript 5.0</h2><p>Phiên bản major mới nhất của TypeScript với nhiều breaking changes quan trọng...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&q=80',
		tags: ['t2'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 2180,
		createdAt: '2024-03-10T09:30:00.000Z',
		updatedAt: '2024-03-10T09:30:00.000Z',
	},
	{
		id: 'p3',
		title: 'Xây dựng REST API với Node.js và Express từ A đến Z',
		slug: 'xay-dung-rest-api-nodejs-express',
		summary: 'Hướng dẫn toàn diện xây dựng RESTful API với Node.js, bao gồm authentication, validation, error handling và deployment lên production.',
		content: '<h2>Cài đặt project</h2><p>Bắt đầu với một project Express cơ bản...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80',
		tags: ['t3'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 4750,
		createdAt: '2024-03-05T07:00:00.000Z',
		updatedAt: '2024-03-05T07:00:00.000Z',
	},
	{
		id: 'p4',
		title: 'CSS Grid vs Flexbox — Khi nào dùng cái nào?',
		slug: 'css-grid-vs-flexbox',
		summary: 'So sánh chi tiết hai hệ thống layout mạnh mẽ nhất của CSS. Tìm hiểu use case tốt nhất cho từng công cụ và cách kết hợp chúng một cách hiệu quả.',
		content: '<h2>CSS Grid</h2><p>Grid là hệ thống layout 2 chiều mạnh mẽ...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800&q=80',
		tags: ['t4'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 1890,
		createdAt: '2024-02-28T10:00:00.000Z',
		updatedAt: '2024-02-28T10:00:00.000Z',
	},
	{
		id: 'p5',
		title: 'Design System: Xây dựng component library cho team',
		slug: 'design-system-component-library',
		summary: 'Thiết lập một design system hoàn chỉnh giúp team đồng nhất giao diện, tăng tốc phát triển và duy trì chất lượng code cao.',
		content: '<h2>Tại sao cần Design System?</h2><p>Khi team phát triển lớn hơn...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
		tags: ['t5', 't1'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 2340,
		createdAt: '2024-02-20T08:30:00.000Z',
		updatedAt: '2024-02-20T08:30:00.000Z',
	},
	{
		id: 'p6',
		title: 'Docker và Kubernetes cho Frontend Developer',
		slug: 'docker-kubernetes-frontend',
		summary: 'Hướng dẫn containerize ứng dụng React với Docker, thiết lập CI/CD pipeline và deploy lên Kubernetes cluster.',
		content: '<h2>Docker cơ bản</h2><p>Dockerfile cho React app...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=800&q=80',
		tags: ['t6'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 3100,
		createdAt: '2024-02-15T09:00:00.000Z',
		updatedAt: '2024-02-15T09:00:00.000Z',
	},
	{
		id: 'p7',
		title: 'PostgreSQL Advanced: Tối ưu query và Index strategy',
		slug: 'postgresql-advanced-query-optimization',
		summary: 'Đi sâu vào việc tối ưu hiệu suất PostgreSQL với explain analyze, partial index, composite index và các kỹ thuật query optimization nâng cao.',
		content: '<h2>EXPLAIN ANALYZE</h2><p>Công cụ mạnh mẽ để phân tích query...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80',
		tags: ['t7'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 1670,
		createdAt: '2024-02-10T07:30:00.000Z',
		updatedAt: '2024-02-10T07:30:00.000Z',
	},
	{
		id: 'p8',
		title: 'Senior Developer: 10 bài học sau 5 năm làm nghề',
		slug: 'senior-developer-10-bai-hoc',
		summary: 'Chia sẻ thực tế những gì tôi đã học được sau 5 năm làm việc trong ngành phần mềm — từ kỹ thuật đến soft skills và cách phát triển sự nghiệp.',
		content: '<h2>1. Code không phải là tất cả</h2><p>Kỹ năng giao tiếp quan trọng không kém...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
		tags: ['t8'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 5820,
		createdAt: '2024-02-05T08:00:00.000Z',
		updatedAt: '2024-02-05T08:00:00.000Z',
	},
	{
		id: 'p9',
		title: 'React Performance: Tối ưu rendering với memo và useMemo',
		slug: 'react-performance-memo-usememo',
		summary: 'Tìm hiểu cách sử dụng React.memo, useMemo và useCallback đúng cách để tránh re-render không cần thiết và cải thiện UX.',
		content: '<h2>Vấn đề re-render</h2><p>React render lại component khi state hoặc props thay đổi...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=800&q=80',
		tags: ['t1', 't2'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 2890,
		createdAt: '2024-01-30T09:00:00.000Z',
		updatedAt: '2024-01-30T09:00:00.000Z',
	},
	{
		id: 'p10',
		title: 'Micro-frontends Architecture với Module Federation',
		slug: 'micro-frontends-module-federation',
		summary: 'Kiến trúc micro-frontend giúp scale team và codebase lớn. Webpack 5 Module Federation là công cụ game-changing cho approach này.',
		content: '<h2>Micro-frontends là gì?</h2><p>Chia nhỏ frontend monolith thành các ứng dụng độc lập...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
		tags: ['t1', 't6'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'draft',
		views: 0,
		createdAt: '2024-01-25T10:00:00.000Z',
		updatedAt: '2024-01-25T10:00:00.000Z',
	},
	{
		id: 'p11',
		title: 'GraphQL vs REST: Chọn API nào cho dự án mới?',
		slug: 'graphql-vs-rest-api',
		summary: 'So sánh toàn diện GraphQL và REST API, phân tích trade-offs và hướng dẫn chọn lựa phù hợp dựa trên yêu cầu dự án cụ thể.',
		content: '<h2>REST API</h2><p>Kiến trúc REST truyền thống với các HTTP methods...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&q=80',
		tags: ['t3', 't7'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'published',
		views: 2100,
		createdAt: '2024-01-20T08:00:00.000Z',
		updatedAt: '2024-01-20T08:00:00.000Z',
	},
	{
		id: 'p12',
		title: 'UX Writing: Ngôn ngữ ảnh hưởng đến trải nghiệm người dùng',
		slug: 'ux-writing-ngon-ngu-trai-nghiem',
		summary: 'Micro-copy, error messages, onboarding text — những từ ngữ nhỏ tạo nên sự khác biệt lớn trong UX. Học cách viết UI text hiệu quả.',
		content: '<h2>UX Writing là gì?</h2><p>Nghệ thuật viết text cho giao diện người dùng...</p>',
		thumbnail: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&q=80',
		tags: ['t5', 't8'],
		author: 'Nguyễn Minh Tuấn',
		authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author',
		status: 'draft',
		views: 0,
		createdAt: '2024-01-15T07:00:00.000Z',
		updatedAt: '2024-01-15T07:00:00.000Z',
	},
];

// ─── Model ──────────────────────────────────────────────────────────────────
export default () => {
	const [posts, setPosts] = useState<IPost[]>(MOCK_POSTS);
	const [tags, setTags] = useState<ITag[]>(MOCK_TAGS);
	const [searchQuery, setSearchQuery] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [activeTag, setActiveTag] = useState('');

	// Debounce search — 300ms
	const debouncedSetSearch = useCallback(
		lodashDebounce((val: string) => setDebouncedSearch(val), 300),
		[],
	);

	const handleSearch = (val: string) => {
		setSearchQuery(val);
		debouncedSetSearch(val);
	};

	// ── Post CRUD ──
	const addPost = (post: Omit<IPost, 'id' | 'views' | 'createdAt' | 'updatedAt'>): IPost => {
		const newPost: IPost = {
			...post,
			id: `p_${Date.now()}`,
			views: 0,
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		};
		setPosts((prev) => [newPost, ...prev]);
		return newPost;
	};

	const updatePost = (id: string, updates: Partial<IPost>) => {
		setPosts((prev) =>
			prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p)),
		);
	};

	const deletePost = (id: string) => {
		setPosts((prev) => prev.filter((p) => p.id !== id));
	};

	const incrementView = (id: string) => {
		setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, views: p.views + 1 } : p)));
	};

	const getPostBySlug = (slug: string) => posts.find((p) => p.slug === slug);
	const getPostById = (id: string) => posts.find((p) => p.id === id);

	const isSlugExists = (slug: string, excludeId?: string) =>
		posts.some((p) => p.slug === slug && p.id !== excludeId);

	// ── Tag CRUD ──
	const addTag = (tag: Omit<ITag, 'id'>): { ok: boolean; message: string } => {
		if (tags.some((t) => t.name.toLowerCase() === tag.name.toLowerCase()))
			return { ok: false, message: `Tag "${tag.name}" đã tồn tại!` };
		setTags((prev) => [...prev, { ...tag, id: `t_${Date.now()}` }]);
		return { ok: true, message: 'Đã thêm tag mới!' };
	};

	const updateTag = (id: string, updates: Partial<ITag>): { ok: boolean; message: string } => {
		if (updates.name && tags.some((t) => t.name.toLowerCase() === updates.name!.toLowerCase() && t.id !== id))
			return { ok: false, message: `Tag "${updates.name}" đã tồn tại!` };
		setTags((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
		return { ok: true, message: 'Đã cập nhật tag!' };
	};

	const deleteTag = (id: string): { ok: boolean; message: string } => {
		const usedInPosts = posts.filter((p) => p.tags.includes(id)).length;
		if (usedInPosts > 0)
			return { ok: false, message: `Tag đang được dùng trong ${usedInPosts} bài viết, không thể xóa!` };
		setTags((prev) => prev.filter((t) => t.id !== id));
		return { ok: true, message: 'Đã xóa tag!' };
	};

	const getTagById = (id: string) => tags.find((t) => t.id === id);

	const getTagUsageCount = (tagId: string) => posts.filter((p) => p.tags.includes(tagId)).length;

	// ── Filtered public posts ──
	const publishedPosts = posts.filter((p) => p.status === 'published');

	const filteredPosts = publishedPosts.filter((p) => {
		const matchSearch =
			!debouncedSearch ||
			p.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
			p.summary.toLowerCase().includes(debouncedSearch.toLowerCase());
		const matchTag = !activeTag || p.tags.includes(activeTag);
		return matchSearch && matchTag;
	});

	return {
		posts,
		tags,
		publishedPosts,
		filteredPosts,
		searchQuery,
		debouncedSearch,
		activeTag,
		setActiveTag,
		handleSearch,
		addPost,
		updatePost,
		deletePost,
		incrementView,
		getPostBySlug,
		getPostById,
		isSlugExists,
		addTag,
		updateTag,
		deleteTag,
		getTagById,
		getTagUsageCount,
	};
};
