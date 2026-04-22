import React from 'react';
import { Row, Col, Typography, Divider } from 'antd';
import {
	GithubOutlined, LinkedinOutlined, TwitterOutlined,
	MailOutlined, LinkOutlined, CodeOutlined,
} from '@ant-design/icons';
import { useModel } from 'umi';
import { AUTHOR_INFO } from '@/models/blog';
import '../style.less';

const { Text, Paragraph } = Typography;

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
	github: <GithubOutlined style={{ fontSize: 18 }} />,
	linkedin: <LinkedinOutlined style={{ fontSize: 18 }} />,
	twitter: <TwitterOutlined style={{ fontSize: 18 }} />,
	email: <MailOutlined style={{ fontSize: 18 }} />,
	website: <LinkOutlined style={{ fontSize: 18 }} />,
};

const SOCIAL_LABELS: Record<string, string> = {
	github: 'GitHub',
	linkedin: 'LinkedIn',
	twitter: 'Twitter / X',
	email: 'Email',
	website: 'Website',
};

const BlogGioiThieu: React.FC = () => {
	const { publishedPosts, tags } = useModel('blog');

	const tagStats = tags.map((tag) => ({
		...tag,
		count: publishedPosts.filter((p) => p.tags.includes(tag.id)).length,
	})).sort((a, b) => b.count - a.count);

	const totalViews = publishedPosts.reduce((s, p) => s + p.views, 0);

	return (
		<div className='blog-content'>
			<div className='blog-about'>
				{/* Hero */}
				<div className='blog-about-hero'>
					<img src={AUTHOR_INFO.avatar} className='about-avatar' alt={AUTHOR_INFO.name} />
					<div className='about-name'>{AUTHOR_INFO.name}</div>
					<div className='about-title'>{AUTHOR_INFO.title}</div>
					{/* Stats row */}
					<Row gutter={[20, 12]} justify='center' style={{ marginTop: 28 }}>
						{[
							{ value: publishedPosts.length, label: 'Bài viết' },
							{ value: totalViews.toLocaleString(), label: 'Lượt xem' },
							{ value: tags.length, label: 'Thẻ chủ đề' },
						].map((stat) => (
							<Col key={stat.label}>
								<div style={{
									textAlign: 'center', background: 'white',
									border: '1px solid #e8e4dc', borderRadius: 12,
									padding: '14px 24px', minWidth: 100,
								}}>
									<div style={{
										fontFamily: 'Georgia, serif', fontSize: 28,
										fontWeight: 700, color: '#1a1a2e', lineHeight: 1,
									}}>
										{stat.value}
									</div>
									<div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{stat.label}</div>
								</div>
							</Col>
						))}
					</Row>
				</div>

				{/* Bio */}
				<div className='blog-about-section'>
					<h3 style={{
						fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700,
						color: '#1a1a2e', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10,
					}}>
						👋 Về tôi
					</h3>
					<Paragraph style={{ fontSize: 16, color: '#444', lineHeight: 1.8, marginBottom: 0 }}>
						{AUTHOR_INFO.bio}
					</Paragraph>
				</div>

				{/* Skills */}
				<div className='blog-about-section'>
					<h3 style={{
						fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700,
						color: '#1a1a2e', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10,
					}}>
						<CodeOutlined style={{ color: '#e63946' }} /> Kỹ năng
					</h3>
					<div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
						{AUTHOR_INFO.skills.map((skill) => (
							<span key={skill} className='skill-tag'>{skill}</span>
						))}
					</div>
				</div>

				{/* Tag cloud */}
				<div className='blog-about-section'>
					<h3 style={{
						fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700,
						color: '#1a1a2e', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10,
					}}>
						🏷️ Chủ đề viết
					</h3>
					<div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
						{tagStats.map((tag) => (
							<div key={tag.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
								<span
									className='blog-tag-pill'
									style={{ background: `${tag.color}20`, color: tag.color, fontSize: 13, padding: '5px 14px' }}
								>
									{tag.name}
								</span>
								<span style={{
									background: '#f5f5f0', color: '#999', fontSize: 11,
									padding: '2px 8px', borderRadius: 20, fontWeight: 600,
								}}>
									{tag.count}
								</span>
							</div>
						))}
					</div>
				</div>

				{/* Social links */}
				<div className='blog-about-section'>
					<h3 style={{
						fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700,
						color: '#1a1a2e', marginBottom: 16,
					}}>
						🔗 Kết nối
					</h3>
					<Row gutter={[12, 12]}>
						{Object.entries(AUTHOR_INFO.social)
							.filter(([, url]) => url)
							.map(([key, url]) => (
								<Col xs={24} sm={12} key={key}>
									<a
										href={url}
										target='_blank'
										rel='noopener noreferrer'
										className='social-link'
										style={{ textDecoration: 'none' }}
									>
										<span style={{ color: '#1a1a2e' }}>{SOCIAL_ICONS[key]}</span>
										<div>
											<div style={{ fontWeight: 600, color: '#1a1a2e', fontSize: 14 }}>
												{SOCIAL_LABELS[key]}
											</div>
											<div style={{ fontSize: 11, color: '#999' }}>{url?.replace('mailto:', '')}</div>
										</div>
									</a>
								</Col>
							))}
					</Row>
				</div>
			</div>
		</div>
	);
};

export default BlogGioiThieu;
