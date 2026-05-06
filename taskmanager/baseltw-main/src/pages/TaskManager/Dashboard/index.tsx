import React, { useMemo } from 'react';
import { Row, Col, Typography, Button, Tooltip } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { useModel, history } from 'umi';
import moment from 'moment';
import {
	STATUS_CONFIG, PRIORITY_CONFIG, isOverdue,
} from '@/models/taskmanager';
import '../style.less';

const { Text } = Typography;

// ─── Circular progress ───────────────────────────────────────────────────────
const CircleProgress: React.FC<{ value: number; color: string; size?: number }> = ({
	value, color, size = 64,
}) => {
	const r = (size - 8) / 2;
	const circ = 2 * Math.PI * r;
	const dash = circ * (value / 100);
	return (
		<svg width={size} height={size} className='tm-progress-ring'>
			<circle cx={size / 2} cy={size / 2} r={r} fill='none' stroke='#2e3347' strokeWidth={6} />
			<circle
				cx={size / 2} cy={size / 2} r={r} fill='none'
				stroke={color} strokeWidth={6}
				strokeDasharray={`${dash} ${circ - dash}`}
				strokeLinecap='round'
			/>
		</svg>
	);
};

// ─── Stat Card ───────────────────────────────────────────────────────────────
const StatCard: React.FC<{
	icon: string; label: string; value: number;
	color: string; glowColor: string; sub?: React.ReactNode;
}> = ({ icon, label, value, color, glowColor, sub }) => (
	<div className='tm-stat-card'>
		<div className='stat-glow' style={{ background: glowColor }} />
		<div className='stat-icon' style={{ background: `${glowColor}22` }}>{icon}</div>
		<div className='stat-value' style={{ color }}>{value}</div>
		<div className='stat-label'>{label}</div>
		{sub && <div className='stat-delta'>{sub}</div>}
	</div>
);

// ─── Mini task item ───────────────────────────────────────────────────────────
const MiniTaskRow: React.FC<{ task: TaskManager.ITask; onEdit: () => void }> = ({ task, onEdit }) => {
	const pri = PRIORITY_CONFIG[task.priority];
	const over = isOverdue(task);
	const daysLeft = moment(task.deadline).diff(moment(), 'days');

	return (
		<div style={{
			display: 'flex', alignItems: 'flex-start', gap: 12,
			padding: '12px 0', borderBottom: '1px solid #2e3347',
		}}>
			<div style={{
				width: 8, height: 8, borderRadius: '50%',
				background: pri.color, flexShrink: 0, marginTop: 5,
			}} />
			<div style={{ flex: 1, minWidth: 0 }}>
				<div style={{
					fontSize: 13, fontWeight: 500, color: over ? '#f87171' : '#e2e8f0',
					whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
				}}>
					{task.name}
				</div>
				<div style={{ fontSize: 11, color: over ? '#f87171' : '#64748b', fontFamily: 'SF Mono, monospace', marginTop: 2 }}>
					{over ? `⚠ Quá hạn ${Math.abs(daysLeft)}d` : daysLeft === 0 ? '🔥 Hôm nay' : `⏱ ${daysLeft}d nữa`}
					{' · '}
					{moment(task.deadline).format('DD/MM')}
				</div>
			</div>
			<button
				onClick={onEdit}
				style={{
					background: 'none', border: 'none', cursor: 'pointer',
					color: '#475569', padding: 4, borderRadius: 6,
					transition: 'color 0.15s',
				}}
				onMouseEnter={(e) => (e.currentTarget.style.color = '#34d399')}
				onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')}
			>
				<EditOutlined style={{ fontSize: 13 }} />
			</button>
		</div>
	);
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const Dashboard: React.FC = () => {
	const {
		tasks, totalTasks, doneTasks, overdueTasks, inProgressTasks, todoTasks,
		openCreate, openEdit,
	} = useModel('taskmanager');

	const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

	const urgentTasks = useMemo(
		() =>
			tasks
				.filter((t) => t.status !== 'done')
				.sort((a, b) => {
					const aOver = isOverdue(a) ? -1 : 0;
					const bOver = isOverdue(b) ? -1 : 0;
					if (aOver !== bOver) return aOver - bOver;
					return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
				})
				.slice(0, 6),
		[tasks],
	);

	const priorityBreakdown = useMemo(() => {
		const counts = { high: 0, medium: 0, low: 0 };
		tasks.filter((t) => t.status !== 'done').forEach((t) => counts[t.priority]++);
		return counts;
	}, [tasks]);

	const recentDone = useMemo(
		() =>
			tasks
				.filter((t) => t.status === 'done')
				.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
				.slice(0, 4),
		[tasks],
	);

	return (
		<div className='tm-page'>
			{/* Page header */}
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
				<div>
					<h2 className='tm-section-title'>Dashboard</h2>
					<p className='tm-section-sub'>
						{moment().format('dddd, DD MMMM YYYY')} —{' '}
						<span style={{ color: '#34d399', fontFamily: 'SF Mono, monospace' }}>
							{totalTasks}
						</span>{' '}
						tasks đang theo dõi
					</p>
				</div>
				<Button
					icon={<PlusOutlined />}
					onClick={() => openCreate()}
					style={{
						background: 'rgba(52,211,153,0.1)', borderColor: 'rgba(52,211,153,0.3)',
						color: '#34d399', borderRadius: 9, fontWeight: 600,
					}}
				>
					Task mới
				</Button>
			</div>

			{/* Stat cards */}
			<Row gutter={[16, 16]} style={{ marginBottom: 28 }}>
				<Col xs={12} sm={6}>
					<StatCard
						icon='📋' label='Tổng task' value={totalTasks}
						color='#e2e8f0' glowColor='#64748b'
						sub={
							<>
								<span style={{ color: '#64748b' }}>Đang theo dõi</span>
							</>
						}
					/>
				</Col>
				<Col xs={12} sm={6}>
					<StatCard
						icon='✅' label='Hoàn thành' value={doneTasks}
						color='#34d399' glowColor='#34d399'
						sub={
							<>
								<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
									<CircleProgress value={completionRate} color='#34d399' size={32} />
									<span style={{ color: '#34d399', fontFamily: 'SF Mono, monospace', fontSize: 11 }}>
										{completionRate}%
									</span>
								</div>
							</>
						}
					/>
				</Col>
				<Col xs={12} sm={6}>
					<StatCard
						icon='⚡' label='Đang làm' value={inProgressTasks}
						color='#38bdf8' glowColor='#38bdf8'
						sub={
							<span style={{ color: '#64748b' }}>
								+ {todoTasks} cần làm
							</span>
						}
					/>
				</Col>
				<Col xs={12} sm={6}>
					<StatCard
						icon='⚠️' label='Quá hạn' value={overdueTasks}
						color={overdueTasks > 0 ? '#f87171' : '#34d399'} glowColor='#f87171'
						sub={
							overdueTasks > 0 ? (
								<span style={{ color: '#f87171', fontFamily: 'SF Mono, monospace', fontSize: 11 }}>
									Cần xử lý ngay!
								</span>
							) : (
								<span style={{ color: '#34d399', fontSize: 11 }}>Tất cả đúng hạn 👍</span>
							)
						}
					/>
				</Col>
			</Row>

			<Row gutter={[20, 20]}>
				{/* Urgent tasks */}
				<Col xs={24} lg={14}>
					<div style={{
						background: '#1a1d27', border: '1px solid #2e3347',
						borderRadius: 14, padding: '20px 24px',
					}}>
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
							<div style={{ fontWeight: 700, color: '#e2e8f0', fontSize: 14 }}>
								⚡ Task ưu tiên & sắp đến hạn
							</div>
							<button
								onClick={() => history.push('/tasks/danh-sach')}
								style={{
									background: 'none', border: 'none', color: '#38bdf8',
									fontSize: 12, cursor: 'pointer', fontFamily: 'SF Mono, monospace',
								}}
							>
								Xem tất cả →
							</button>
						</div>
						{urgentTasks.length === 0 ? (
							<div style={{ textAlign: 'center', padding: '32px 0', color: '#475569' }}>
								<div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
								<div style={{ fontSize: 13 }}>Không có task nào đang chờ xử lý!</div>
							</div>
						) : (
							urgentTasks.map((task) => (
								<MiniTaskRow key={task.id} task={task} onEdit={() => openEdit(task)} />
							))
						)}
					</div>
				</Col>

				{/* Right column */}
				<Col xs={24} lg={10}>
					{/* Priority breakdown */}
					<div style={{
						background: '#1a1d27', border: '1px solid #2e3347',
						borderRadius: 14, padding: '20px 24px', marginBottom: 16,
					}}>
						<div style={{ fontWeight: 700, color: '#e2e8f0', fontSize: 14, marginBottom: 16 }}>
							🎯 Phân bổ ưu tiên (chưa xong)
						</div>
						{[
							{ key: 'high' as TaskManager.TPriority, label: 'Cao', color: '#f87171' },
							{ key: 'medium' as TaskManager.TPriority, label: 'Trung bình', color: '#fbbf24' },
							{ key: 'low' as TaskManager.TPriority, label: 'Thấp', color: '#34d399' },
						].map((p) => {
							const count = priorityBreakdown[p.key];
							const pct = totalTasks > 0 ? (count / totalTasks) * 100 : 0;
							return (
								<div key={p.key} style={{ marginBottom: 14 }}>
									<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
										<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
											<div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
											<span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>{p.label}</span>
										</div>
										<span style={{
											fontSize: 12, fontFamily: 'SF Mono, monospace',
											color: p.color, fontWeight: 700,
										}}>
											{count}
										</span>
									</div>
									<div style={{ background: '#2e3347', borderRadius: 4, height: 6, overflow: 'hidden' }}>
										<div style={{
											height: '100%', borderRadius: 4,
											background: p.color,
											width: `${pct}%`,
											transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
										}} />
									</div>
								</div>
							);
						})}
					</div>

					{/* Status overview */}
					<div style={{
						background: '#1a1d27', border: '1px solid #2e3347',
						borderRadius: 14, padding: '20px 24px',
					}}>
						<div style={{ fontWeight: 700, color: '#e2e8f0', fontSize: 14, marginBottom: 16 }}>
							📊 Tiến độ theo cột
						</div>
						{(Object.entries(STATUS_CONFIG) as [TaskManager.TStatus, any][]).map(([key, cfg]) => {
							const count = tasks.filter((t) => t.status === key).length;
							const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
							return (
								<div key={key} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
									<div style={{
										width: 56, height: 56, borderRadius: 12,
										background: cfg.bg, border: `1px solid ${cfg.color}33`,
										display: 'flex', flexDirection: 'column', alignItems: 'center',
										justifyContent: 'center', flexShrink: 0,
									}}>
										<span style={{ fontSize: 18 }}>{cfg.icon}</span>
									</div>
									<div style={{ flex: 1 }}>
										<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
											<span style={{ fontSize: 12, color: cfg.color, fontWeight: 600 }}>{cfg.label}</span>
											<span style={{
												fontSize: 12, fontFamily: 'SF Mono, monospace',
												color: '#64748b',
											}}>
												{count} / {totalTasks}
											</span>
										</div>
										<div style={{ background: '#2e3347', borderRadius: 4, height: 5 }}>
											<div style={{
												height: '100%', borderRadius: 4,
												background: cfg.color,
												width: `${pct}%`,
												transition: 'width 0.8s ease',
											}} />
										</div>
									</div>
								</div>
							);
						})}
					</div>
				</Col>
			</Row>

			{/* Recently done */}
			{recentDone.length > 0 && (
				<div style={{
					background: '#1a1d27', border: '1px solid #2e3347',
					borderRadius: 14, padding: '20px 24px', marginTop: 20,
				}}>
					<div style={{ fontWeight: 700, color: '#e2e8f0', fontSize: 14, marginBottom: 14 }}>
						🏆 Hoàn thành gần đây
					</div>
					<Row gutter={[12, 8]}>
						{recentDone.map((task) => (
							<Col xs={24} sm={12} key={task.id}>
								<div style={{
									display: 'flex', alignItems: 'center', gap: 10,
									padding: '8px 12px', background: '#0a1f17',
									border: '1px solid rgba(52,211,153,0.15)',
									borderRadius: 8,
								}}>
									<span style={{ fontSize: 14 }}>✅</span>
									<div style={{ flex: 1, minWidth: 0 }}>
										<div style={{
											fontSize: 12, color: '#34d399', fontWeight: 500,
											whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
										}}>
											{task.name}
										</div>
										<div style={{ fontSize: 10, color: '#475569', fontFamily: 'SF Mono, monospace' }}>
											{moment(task.updatedAt).fromNow()}
										</div>
									</div>
								</div>
							</Col>
						))}
					</Row>
				</div>
			)}
		</div>
	);
};

export default Dashboard;
