import React, { useState, useMemo } from 'react';
import { Row, Col, Input, Pagination, Empty, Spin, Tag, Typography, Badge } from 'antd';
import { SearchOutlined, EyeOutlined, CalendarOutlined, FireOutlined } from '@ant-design/icons';
import { useModel, history } from 'umi';
import moment from 'moment';
import type { IPost } from '@/models/blog';
import '../style.less';

const { Text } = Typography;

const PAGE_SIZE = 9;

// ─── Tag Pill ────────────────────────────────────────────────────────────────
const TagPill: React.FC<{
	tag: { id: string; name: string; color: string };
	active: boolean;
	onClick: () => void;
}> = ({ tag, active, onClick }) => (
	<span
		className={`blog-tag-pill ${active ? 'active' : ''}`}
		style={{ background: active ? '' : `${tag.color}22`, color: active ? '' : tag.color }}
		onClick={onClick}
	>
		{tag.name}
	</span>
);

// ─── Post Card ────────────────────────────────────────────────────────────────
const PostCard: React.FC<{ post: IPost; tags: any[] }> = ({ post, tags }) => {
	const postTags = tags.filter((t) => post.tags.includes(t.id));

	return (
		<div className='blog-card' onClick={() => history.push(`/blog/bai-viet/${post.slug}`)}>
			<div className='blog-card-img'>
				<img src={post.thumbnail} alt={post.title} loading='lazy' />
				<div className='card-overlay' />
			</div>
			<div className='blog-card-body'>
				<div className='blog-card-tags'>
					{postTags.slice(0, 2).map((t) => (
						<span
							key={t.id}
							className='blog-card-tag'
							style={{ background: `${t.color}20`, color: t.color }}
						>
							{t.name}
						</span>
					))}
				</div>
				<div className='blog-card-title'>{post.title}</div>
				<div className='blog-card-summary'>{post.summary}</div>
				<div className='blog-card-meta'>
					<img src={post.authorAvatar} className='meta-avatar' alt={post.author} />
					<div>
						<div style={{ fontWeight: 600, fontSize: 12, color: '#1a1a2e' }}>{post.author}</div>
						<div style={{ fontSize: 11, color: '#999' }}>
							<CalendarOutlined style={{ marginRight: 3 }} />
							{moment(post.createdAt).format('DD/MM/YYYY')}
						</div>
					</div>
					<div className='meta-views'>
						<EyeOutlined style={{ fontSize: 12 }} />
						<span>{post.views.toLocaleString()}</span>
					</div>
				</div>
			</div>
		</div>
	);
};

// ─── Hero Post ────────────────────────────────────────────────────────────────
const HeroPost: React.FC<{ post: IPost; tags: any[] }> = ({ post, tags }) => {
	const postTags = tags.filter((t) => post.tags.includes(t.id));
	return (
		<div className='blog-hero-post' onClick={() => history.push(`/blog/bai-viet/${post.slug}`)}>
			<img src={post.thumbnail} alt={post.title} />
			<div className='hero-overlay'>
				<div>
					<span className='hero-badge'>
						<FireOutlined style={{ marginRight: 4 }} />
						Bài nổi bật
					</span>
				</div>
				<div className='hero-title'>{post.title}</div>
				<div className='hero-summary'>{post.summary}</div>
				<div className='hero-meta'>
					<img
						src={post.authorAvatar}
						style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.4)' }}
						alt=''
					/>
					<span style={{ fontWeight: 600, color: 'white' }}>{post.author}</span>
					<span>·</span>
					<CalendarOutlined />
					<span>{moment(post.createdAt).format('DD/MM/YYYY')}</span>
					<span>·</span>
					<EyeOutlined />
					<span>{post.views.toLocaleString()} lượt xem</span>
					<span>·</span>
					{postTags.slice(0, 2).map((t) => (
						<span
							key={t.id}
							style={{
								background: `${t.color}33`, color: t.color, padding: '2px 8px',
								borderRadius: 20, fontSize: 11, fontWeight: 600,
							}}
						>
							{t.name}
						</span>
					))}
				</div>
			</div>
		</div>
	);
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const BlogTrangChu: React.FC = () => {
	const { filteredPosts, publishedPosts, tags, searchQuery, activeTag, handleSearch, setActiveTag } =
		useModel('blog');
	const [page, setPage] = useState(1);

	// Reset page when filters change
	const resetPage = () => setPage(1);

	const heroPost = useMemo(
		() => publishedPosts.reduce((max, p) => (p.views > max.views ? p : max), publishedPosts[0]),
		[publishedPosts],
	);

	const paginatedPosts = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return filteredPosts.slice(start, start + PAGE_SIZE);
	}, [filteredPosts, page]);

	const handleTagClick = (tagId: string) => {
		setActiveTag(activeTag === tagId ? '' : tagId);
		resetPage();
	};

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		handleSearch(e.target.value);
		resetPage();
	};

	return (
		<div className='blog-content'>
			{/* Hero section */}
			{heroPost && !searchQuery && !activeTag && <HeroPost post={heroPost} tags={tags} />}

			{/* Header + Search */}
			<Row gutter={[24, 16]} align='middle' style={{ marginBottom: 28 }}>
				<Col xs={24} md={12}>
					<h2 className='blog-section-title'>
						{activeTag
							? `Thẻ: ${tags.find((t) => t.id === activeTag)?.name}`
							: searchQuery
							? 'Kết quả tìm kiếm'
							: 'Bài viết mới nhất'}
					</h2>
					<Text type='secondary' style={{ fontSize: 14, marginTop: 8, display: 'block' }}>
						{filteredPosts.length} bài viết{activeTag || searchQuery ? ' phù hợp' : ''}
					</Text>
				</Col>
				<Col xs={24} md={12}>
					<div className='blog-search-bar'>
						<Input
							placeholder='Tìm kiếm bài viết...'
							value={searchQuery}
							onChange={handleSearchChange}
							bordered={false}
							prefix={<SearchOutlined />}
							style={{ fontSize: 15 }}
							allowClear
						/>
					</div>
				</Col>
			</Row>

			{/* Tag filter */}
			<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
				<span
					className={`blog-tag-pill ${!activeTag ? 'active' : ''}`}
					style={{ background: !activeTag ? '' : '#f0f0f0', color: !activeTag ? '' : '#666' }}
					onClick={() => { setActiveTag(''); resetPage(); }}
				>
					🗂 Tất cả
				</span>
				{tags.map((tag) => (
					<TagPill
						key={tag.id}
						tag={tag}
						active={activeTag === tag.id}
						onClick={() => handleTagClick(tag.id)}
					/>
				))}
			</div>

			{/* Posts grid */}
			{filteredPosts.length === 0 ? (
				<div style={{ textAlign: 'center', padding: '80px 0' }}>
					<Empty description='Không tìm thấy bài viết nào' image={Empty.PRESENTED_IMAGE_SIMPLE} />
				</div>
			) : (
				<>
					<Row gutter={[24, 24]}>
						{paginatedPosts.map((post) => (
							<Col key={post.id} xs={24} sm={12} lg={8}>
								<PostCard post={post} tags={tags} />
							</Col>
						))}
					</Row>

					{filteredPosts.length > PAGE_SIZE && (
						<div style={{ textAlign: 'center', marginTop: 48 }}>
							<Pagination
								current={page}
								pageSize={PAGE_SIZE}
								total={filteredPosts.length}
								onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
								showSizeChanger={false}
								style={{ display: 'inline-flex' }}
							/>
						</div>
					)}
				</>
			)}
		</div>
	);
};

export default BlogTrangChu;
