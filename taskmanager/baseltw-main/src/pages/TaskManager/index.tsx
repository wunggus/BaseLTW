import React from 'react';
import { Outlet, useLocation, history } from 'umi';
import { Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import TaskForm from './components/TaskForm';
import './style.less';

const NAV_ITEMS = [
	{ path: '/tasks/dashboard', label: 'Dashboard', icon: '◈' },
	{ path: '/tasks/kanban', label: 'Kanban', icon: '⊞' },
	{ path: '/tasks/danh-sach', label: 'Danh sách', icon: '≡' },
];

const TaskManagerLayout: React.FC = () => {
	const location = useLocation();
	const { openCreate } = useModel('taskmanager');

	return (
		<div className='tm-wrap'>
			{/* Topbar */}
			<header className='tm-topbar'>
				<div className='tm-topbar-inner'>
					<div className='tm-topbar-logo' onClick={() => history.push('/tasks/dashboard')}>
						<span className='logo-bracket'>[</span>
						<span>tasks</span>
						<span className='logo-bracket'>]</span>
					</div>

					<nav className='tm-topbar-nav'>
						{NAV_ITEMS.map((item) => (
							<button
								key={item.path}
								className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
								onClick={() => history.push(item.path)}
							>
								<span style={{ fontFamily: 'SF Mono, monospace', fontSize: 14 }}>{item.icon}</span>
								<span>{item.label}</span>
							</button>
						))}
					</nav>

					<Button
						className='tm-topbar-add-btn'
						icon={<PlusOutlined />}
						onClick={() => openCreate()}
					>
						Tạo task
					</Button>
				</div>
			</header>

			{/* Page */}
			<Outlet />

			{/* Global Form Modal */}
			<TaskForm />
		</div>
	);
};

export default TaskManagerLayout;
