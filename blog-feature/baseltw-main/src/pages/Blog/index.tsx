import React from 'react';
import { useLocation, history, Outlet } from 'umi';
import './style.less';

const NAV_ITEMS = [
	{ path: '/blog', label: 'Trang chủ', exact: true },
	{ path: '/blog/gioi-thieu', label: 'Giới thiệu' },
	{ path: '/blog/quan-ly-bai', label: 'Quản lý bài viết' },
	{ path: '/blog/quan-ly-the', label: 'Quản lý thẻ' },
];

const BlogLayout: React.FC = () => {
	const location = useLocation();

	const isActive = (path: string, exact?: boolean) => {
		if (exact) return location.pathname === path;
		return location.pathname.startsWith(path);
	};

	return (
		<div className='blog-wrap'>
			{/* Navigation */}
			<nav className='blog-nav'>
				<div className='blog-nav-inner'>
					<span className='blog-nav-logo' onClick={() => history.push('/blog')}>
						Dev<span>.</span>Blog
					</span>
					<div className='blog-nav-links'>
						{NAV_ITEMS.map((item) => (
							<button
								key={item.path}
								className={`nav-link ${isActive(item.path, item.exact) ? 'active' : ''}`}
								onClick={() => history.push(item.path)}
							>
								{item.label}
							</button>
						))}
					</div>
				</div>
			</nav>

			{/* Page content */}
			<Outlet />
		</div>
	);
};

export default BlogLayout;
