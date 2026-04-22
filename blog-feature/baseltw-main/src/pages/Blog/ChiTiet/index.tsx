import React, { useEffect, useMemo } from 'react';
import { Button, Tag, Row, Col, Empty, Divider, Typography, Space } from 'antd';
import {
	ArrowLeftOutlined, EyeOutlined, CalendarOutlined, TagOutlined,
	GithubOutlined, LinkedinOutlined, TwitterOutlined, MailOutlined,
	LinkOutlined,
} from '@ant-design/icons';
import { useModel, history, useParams } from 'umi';
import moment from 'moment';
import { AUTHOR_INFO } from '@/models/blog';
import '../style.less';

const { Text, Title } = Typography;

const BlogChiTiet: React.FC = () => {
	const { slug } = useParams<{ slug: string }>();
	const { posts, tags, getPostBySlug, incrementView, getTagById } = useModel('blog');

	const post = useMemo(() => getPostBySlug(slug), [slug, posts]);

	// Increment view count on mount
	useEffect(() => {
		if (post) {
			incrementView(post.id);
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}, [post?.id]);

	if (!post) {
		return (
			<div className='blog-content' style={{ textAlign: 'center', paddingTop: 80 }}>
				<Empty
					description='Không tìm thấy bài viết'
					image={Empty.PRESENTED_IMAGE_SIMPLE}
				/>
				<Button
					type='primary'
					icon={<ArrowLeftOutlined />}
					onClick={() => history.push('/blog')}
					style={{ marginTop: 16, borderRadius: 8, background: '#1a1a2e', borderColor: '#1a1a2e' }}
				>
					Quay lại trang chủ
				</Button>
			</div>
		);
	}

	const postTags = tags.filter((t) => post.tags.includes(t.id));

	// Related posts: same tags, exclude current
	const related = useMemo(() => {
		return posts
			.filter((p) => p.id !== post.id && p.status === 'published' && p.tags.some((t) => post.tags.includes(t)))
			.sort((a, b) => {
				// Sort by number of shared tags
				const sharedA = a.tags.filter((t) => post.tags.includes(t)).length;
				const sharedB = b.tags.filter((t) => post.tags.includes(t)).length;
				return sharedB - sharedA;
			})
			.slice(0, 4);
	}, [posts, post]);

	return (
		<div className='blog-content'>
			<div style={{ maxWidth: 1100, margin: '0 auto' }}>
				<Row gutter={[40, 40]}>
					{/* ── Main content ── */}
					<Col xs={24} lg={16}>
						{/* Back button */}
						<Button
							icon={<ArrowLeftOutlined />}
							onClick={() => history.goBack()}
							style={{
								marginBottom: 24, borderRadius: 8,
								border: '1px solid #e8e4dc', fontWeight: 500,
							}}
						>
							Quay lại
						</Button>

						<div className='blog-detail'>
							{/* Tags */}
							<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
								{postTags.map((tag) => (
									<span
										key={tag.id}
										className='blog-tag-pill'
										style={{ background: `${tag.color}20`, color: tag.color, cursor: 'pointer' }}
										onClick={() => {
											history.push('/blog');
										}}
									>
										{tag.name}
									</span>
								))}
							</div>

							{/* Title */}
							<h1 className='blog-detail-title'>{post.title}</h1>

							{/* Meta */}
							<div className='blog-detail-meta'>
								<img
									src={post.authorAvatar}
									style={{ width: 44, height: 44, borderRadius: '50%', border: '2px solid #e8e4dc' }}
									alt={post.author}
								/>
								<div style={{ flex: 1 }}>
									<div style={{ fontWeight: 700, color: '#1a1a2e', fontSize: 15 }}>{post.author}</div>
									<div style={{ fontSize: 12, color: '#999', display: 'flex', gap: 12 }}>
										<span>
											<CalendarOutlined style={{ marginRight: 4 }} />
											{moment(post.createdAt).format('DD MMMM, YYYY')}
										</span>
									</div>
								</div>
								<div style={{
									display: 'flex', alignItems: 'center', gap: 6,
									background: '#f5f5f0', padding: '6px 14px', borderRadius: 20,
									fontSize: 13, color: '#6b6b6b',
								}}>
									<EyeOutlined />
									<span style={{ fontWeight: 600, color: '#1a1a2e' }}>{post.views.toLocaleString()}</span>
									<span>lượt xem</span>
								</div>
							</div>

							{/* Cover image */}
							<img
								src={post.thumbnail}
								alt={post.title}
								className='blog-detail-cover'
							/>

							{/* Summary */}
							<div style={{
								background: '#fef9f4', borderLeft: '4px solid #e63946',
								borderRadius: '0 10px 10px 0', padding: '16px 20px',
								marginBottom: 32, fontSize: 16, color: '#444',
								lineHeight: 1.7, fontStyle: 'italic',
							}}>
								{post.summary}
							</div>

							{/* Content */}
							<div
								className='blog-detail-body'
								dangerouslySetInnerHTML={{ __html: post.content }}
							/>

							{/* Tags footer */}
							<Divider />
							<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
								<TagOutlined style={{ color: '#6b6b6b' }} />
								<Text type='secondary' style={{ fontSize: 13 }}>Thẻ:</Text>
								{postTags.map((tag) => (
									<span
										key={tag.id}
										className='blog-tag-pill'
										style={{ background: `${tag.color}20`, color: tag.color }}
									>
										{tag.name}
									</span>
								))}
							</div>

							{/* Author box */}
							<div className='blog-author-box'>
								<img src={AUTHOR_INFO.avatar} className='author-avatar' alt={AUTHOR_INFO.name} />
								<div>
									<div className='author-name'>{AUTHOR_INFO.name}</div>
									<div className='author-title'>{AUTHOR_INFO.title}</div>
									<div className='author-bio'>{AUTHOR_INFO.bio.slice(0, 180)}...</div>
								</div>
							</div>
						</div>
					</Col>

					{/* ── Sidebar ── */}
					<Col xs={24} lg={8}>
						<div style={{ position: 'sticky', top: 80 }}>
							{/* Related posts */}
							{related.length > 0 && (
								<div style={{
									background: 'white', border: '1px solid #e8e4dc',
									borderRadius: 14, padding: '20px 24px',
								}}>
									<h3 style={{
										fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700,
										color: '#1a1a2e', marginBottom: 0, paddingBottom: 14,
										borderBottom: '2px solid #e8e4dc',
									}}>
										Bài viết liên quan
									</h3>
									<div className='blog-related'>
										{related.map((rel) => {
											const relTags = tags.filter((t) => rel.tags.includes(t.id)).slice(0, 1);
											return (
												<div
													key={rel.id}
													className='blog-related-item'
													onClick={() => { history.push(`/blog/bai-viet/${rel.slug}`); window.scrollTo({ top: 0 }); }}
												>
													<img src={rel.thumbnail} alt={rel.title} />
													<div style={{ minWidth: 0 }}>
														{relTags.map((t) => (
															<span key={t.id} style={{
																fontSize: 10, fontWeight: 700, color: t.color,
																textTransform: 'uppercase', letterSpacing: 0.5,
															}}>
																{t.name}
															</span>
														))}
														<div className='related-title'>{rel.title}</div>
														<div className='related-date'>
															<EyeOutlined style={{ marginRight: 3 }} />
															{rel.views.toLocaleString()} lượt xem
														</div>
													</div>
												</div>
											);
										})}
									</div>
								</div>
							)}

							{/* All tags */}
							<div style={{
								background: 'white', border: '1px solid #e8e4dc',
								borderRadius: 14, padding: '20px 24px', marginTop: 20,
							}}>
								<h3 style={{
									fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700,
									color: '#1a1a2e', marginBottom: 14,
								}}>
									Tất cả thẻ
								</h3>
								<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
									{tags.map((tag) => (
										<span
											key={tag.id}
											className='blog-tag-pill'
											style={{ background: `${tag.color}20`, color: tag.color }}
											onClick={() => history.push('/blog')}
										>
											{tag.name}
										</span>
									))}
								</div>
							</div>
						</div>
					</Col>
				</Row>
			</div>
		</div>
	);
};

export default BlogChiTiet;
