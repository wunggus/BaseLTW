import React, { useState, useMemo } from 'react';
import {
	Table, Button, Input, Select, Space, Popconfirm, Tooltip,
	Typography, Badge, Tag, message as antMsg,
} from 'antd';
import type { ColumnsType, TableProps } from 'antd/es/table';
import {
	SearchOutlined, EditOutlined, DeleteOutlined, PlusOutlined,
	SortAscendingOutlined, SortDescendingOutlined, FilterOutlined, ReloadOutlined,
	ClockCircleOutlined, EyeOutlined,
} from '@ant-design/icons';
import { useModel, history } from 'umi';
import moment from 'moment';
import { STATUS_CONFIG, PRIORITY_CONFIG, isOverdue } from '@/models/taskmanager';
import '../style.less';

const { Text } = Typography;
const { Option } = Select;

type TSortDeadline = 'asc' | 'desc' | '';

const DanhSach: React.FC = () => {
	const { tasks, deleteTask, openEdit, openCreate, allTags } = useModel('taskmanager');

	const [search, setSearch] = useState('');
	const [filterStatus, setFilterStatus] = useState<TaskManager.TStatus | ''>('');
	const [filterPriority, setFilterPriority] = useState<TaskManager.TPriority | ''>('');
	const [filterTag, setFilterTag] = useState('');
	const [sortDeadline, setSortDeadline] = useState<TSortDeadline>('');

	const filtered = useMemo(() => {
		let list = [...tasks];
		if (search.trim()) {
			const q = search.toLowerCase();
			list = list.filter(
				(t) =>
					t.name.toLowerCase().includes(q) ||
					t.description.toLowerCase().includes(q) ||
					t.tags.some((tag) => tag.toLowerCase().includes(q)),
			);
		}
		if (filterStatus) list = list.filter((t) => t.status === filterStatus);
		if (filterPriority) list = list.filter((t) => t.priority === filterPriority);
		if (filterTag) list = list.filter((t) => t.tags.includes(filterTag));
		if (sortDeadline === 'asc')
			list.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
		else if (sortDeadline === 'desc')
			list.sort((a, b) => new Date(b.deadline).getTime() - new Date(a.deadline).getTime());
		return list;
	}, [tasks, search, filterStatus, filterPriority, filterTag, sortDeadline]);

	const handleDelete = (id: string) => {
		deleteTask(id);
		antMsg.success({ content: 'Đã xóa task', duration: 1.5 });
	};

	const hasFilter = search || filterStatus || filterPriority || filterTag || sortDeadline;
	const resetAll = () => {
		setSearch('');
		setFilterStatus('');
		setFilterPriority('');
		setFilterTag('');
		setSortDeadline('');
	};

	const columns: ColumnsType<TaskManager.ITask> = [
		{
			title: '#',
			key: 'index',
			width: 44,
			align: 'center',
			render: (_, __, i) => (
				<Text style={{ color: '#475569', fontSize: 11, fontFamily: 'SF Mono, monospace' }}>
					{String(i + 1).padStart(2, '0')}
				</Text>
			),
		},
		{
			title: 'Tên task',
			key: 'name',
			render: (_, r) => {
				const over = isOverdue(r);
				return (
					<div>
						<div style={{
							fontSize: 13, fontWeight: 600,
							color: over ? '#f87171' : '#e2e8f0',
							display: 'flex', alignItems: 'flex-start', gap: 6,
						}}>
							{over && <span title='Quá hạn'>⚠</span>}
							{r.name}
						</div>
						{r.description && (
							<div style={{
								fontSize: 11, color: '#475569', marginTop: 3,
								maxWidth: 340, overflow: 'hidden', textOverflow: 'ellipsis',
								whiteSpace: 'nowrap',
							}}>
								{r.description}
							</div>
						)}
					</div>
				);
			},
			width: 320,
		},
		{
			title: 'Trạng thái',
			dataIndex: 'status',
			key: 'status',
			width: 140,
			align: 'center',
			render: (v: TaskManager.TStatus) => {
				const cfg = STATUS_CONFIG[v];
				return (
					<span style={{
						background: cfg.bg, color: cfg.color,
						border: `1px solid ${cfg.color}33`,
						padding: '3px 10px', borderRadius: 6,
						fontSize: 11, fontWeight: 600,
						fontFamily: 'SF Mono, monospace',
						display: 'inline-flex', alignItems: 'center', gap: 5,
					}}>
						{cfg.icon} {cfg.label}
					</span>
				);
			},
			filters: (Object.entries(STATUS_CONFIG) as [TaskManager.TStatus, any][]).map(([k, v]) => ({
				text: `${v.icon} ${v.label}`,
				value: k,
			})),
			onFilter: (value, record) => record.status === value,
		},
		{
			title: 'Ưu tiên',
			dataIndex: 'priority',
			key: 'priority',
			width: 120,
			align: 'center',
			render: (v: TaskManager.TPriority) => {
				const cfg = PRIORITY_CONFIG[v];
				return (
					<span className='tm-priority' style={{ background: cfg.bg, color: cfg.color }}>
						{cfg.dot} {cfg.label}
					</span>
				);
			},
			sorter: (a, b) => {
				const order = { high: 0, medium: 1, low: 2 };
				return order[a.priority] - order[b.priority];
			},
		},
		{
			title: (
				<div
					style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
					onClick={() => setSortDeadline(
						sortDeadline === '' ? 'asc' : sortDeadline === 'asc' ? 'desc' : '',
					)}
				>
					<ClockCircleOutlined />
					<span>Deadline</span>
					{sortDeadline === 'asc' && <SortAscendingOutlined style={{ color: '#34d399' }} />}
					{sortDeadline === 'desc' && <SortDescendingOutlined style={{ color: '#34d399' }} />}
					{!sortDeadline && <SortAscendingOutlined style={{ color: '#334155' }} />}
				</div>
			),
			dataIndex: 'deadline',
			key: 'deadline',
			width: 130,
			align: 'center',
			render: (v: string, r) => {
				if (!v) return <Text style={{ color: '#334155' }}>—</Text>;
				const over = isOverdue(r);
				const daysLeft = moment(v).diff(moment(), 'days');
				return (
					<div>
						<div style={{
							fontFamily: 'SF Mono, monospace', fontSize: 12, fontWeight: 600,
							color: over ? '#f87171' : daysLeft <= 2 ? '#fbbf24' : '#94a3b8',
						}}>
							{moment(v).format('DD/MM/YY')}
						</div>
						<div style={{
							fontSize: 10, color: over ? '#ef4444' : '#475569',
							fontFamily: 'SF Mono, monospace',
						}}>
							{over ? `Quá ${Math.abs(daysLeft)}d` : daysLeft === 0 ? 'Hôm nay' : `${daysLeft}d nữa`}
						</div>
					</div>
				);
			},
		},
		{
			title: 'Tags',
			dataIndex: 'tags',
			key: 'tags',
			width: 180,
			render: (tags: string[]) => (
				<div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
					{tags.slice(0, 3).map((tag) => (
						<span key={tag} className='tm-tag'>{tag}</span>
					))}
					{tags.length > 3 && (
						<span className='tm-tag' style={{ color: '#64748b' }}>+{tags.length - 3}</span>
					)}
				</div>
			),
		},
		{
			title: 'Ngày tạo',
			dataIndex: 'createdAt',
			key: 'createdAt',
			width: 100,
			align: 'center',
			render: (v: string) => (
				<Text style={{ fontSize: 11, color: '#475569', fontFamily: 'SF Mono, monospace' }}>
					{moment(v).format('DD/MM/YY')}
				</Text>
			),
			sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
		},
		{
			title: '',
			key: 'actions',
			width: 80,
			align: 'center',
			fixed: 'right',
			render: (_, r) => (
				<Space size={4}>
					<Tooltip title='Chỉnh sửa'>
						<Button
							type='text' size='small' icon={<EditOutlined />}
							onClick={() => openEdit(r)}
							style={{ color: '#38bdf8', borderRadius: 6 }}
						/>
					</Tooltip>
					<Popconfirm
						title={
							<div>
								<div style={{ fontWeight: 600, marginBottom: 4, color: '#e2e8f0' }}>Xóa task này?</div>
								<div style={{ fontSize: 12, color: '#64748b', maxWidth: 200 }}>
									"{r.name.slice(0, 50)}"
								</div>
							</div>
						}
						onConfirm={() => handleDelete(r.id)}
						okText='Xóa' cancelText='Hủy'
						okButtonProps={{ danger: true }}
					>
						<Tooltip title='Xóa'>
							<Button
								type='text' size='small' danger icon={<DeleteOutlined />}
								style={{ borderRadius: 6 }}
							/>
						</Tooltip>
					</Popconfirm>
				</Space>
			),
		},
	];

	// row style for overdue
	const rowClassName = (record: TaskManager.ITask) => isOverdue(record) ? 'tm-row-overdue' : '';

	const stats = {
		total: tasks.length,
		overdue: tasks.filter(isOverdue).length,
		done: tasks.filter((t) => t.status === 'done').length,
	};

	return (
		<div className='tm-page'>
			{/* Header */}
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
				<div>
					<h2 className='tm-section-title'>Danh sách Task</h2>
					<p className='tm-section-sub'>
						Tất cả{' '}
						<span style={{ color: '#34d399', fontFamily: 'SF Mono, monospace' }}>{tasks.length}</span>{' '}
						tasks —{' '}
						{stats.overdue > 0 && (
							<span style={{ color: '#f87171', fontFamily: 'SF Mono, monospace' }}>
								{stats.overdue} quá hạn ·{' '}
							</span>
						)}
						<span style={{ color: '#34d399', fontFamily: 'SF Mono, monospace' }}>
							{stats.done} hoàn thành
						</span>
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
					Thêm task
				</Button>
			</div>

			{/* Filter bar */}
			<div className='tm-filter-bar'>
				<Input
					prefix={<SearchOutlined style={{ color: '#475569' }} />}
					placeholder='Tìm kiếm task...'
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					allowClear
					style={{ width: 240, borderRadius: 8 }}
				/>
				<Select
					placeholder='Trạng thái'
					value={filterStatus || undefined}
					onChange={(v) => setFilterStatus(v || '')}
					allowClear
					style={{ width: 150, borderRadius: 8 }}
				>
					{(Object.entries(STATUS_CONFIG) as [TaskManager.TStatus, any][]).map(([k, v]) => (
						<Option key={k} value={k}>
							<span style={{ color: v.color, fontWeight: 600 }}>
								{v.icon} {v.label}
							</span>
						</Option>
					))}
				</Select>
				<Select
					placeholder='Ưu tiên'
					value={filterPriority || undefined}
					onChange={(v) => setFilterPriority(v || '')}
					allowClear
					style={{ width: 150, borderRadius: 8 }}
				>
					{(Object.entries(PRIORITY_CONFIG) as [TaskManager.TPriority, any][]).map(([k, v]) => (
						<Option key={k} value={k}>
							<span style={{ color: v.color, fontWeight: 600 }}>{v.dot} {v.label}</span>
						</Option>
					))}
				</Select>
				{allTags.length > 0 && (
					<Select
						placeholder='Tag'
						value={filterTag || undefined}
						onChange={(v) => setFilterTag(v || '')}
						allowClear
						showSearch
						style={{ width: 140, borderRadius: 8 }}
					>
						{allTags.map((tag) => (
							<Option key={tag} value={tag}>
								<span style={{ fontFamily: 'SF Mono, monospace', fontSize: 11 }}>{tag}</span>
							</Option>
						))}
					</Select>
				)}
				<Select
					placeholder='Sắp xếp deadline'
					value={sortDeadline || undefined}
					onChange={(v) => setSortDeadline(v || '')}
					allowClear
					style={{ width: 160, borderRadius: 8 }}
				>
					<Option value='asc'>↑ Sớm nhất trước</Option>
					<Option value='desc'>↓ Muộn nhất trước</Option>
				</Select>
				{hasFilter && (
					<Tooltip title='Xóa bộ lọc'>
						<Button
							icon={<ReloadOutlined />}
							onClick={resetAll}
							style={{
								background: 'rgba(248,113,113,0.1)', borderColor: 'rgba(248,113,113,0.3)',
								color: '#f87171', borderRadius: 8,
							}}
						/>
					</Tooltip>
				)}
				<div style={{ marginLeft: 'auto' }}>
					<Text style={{
						fontSize: 11, color: '#475569',
						fontFamily: 'SF Mono, monospace',
					}}>
						{filtered.length}/{tasks.length} tasks
					</Text>
				</div>
			</div>

			{/* Active filters display */}
			{hasFilter && (
				<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
					{search && (
						<span style={{
							background: '#242836', border: '1px solid #2e3347',
							borderRadius: 20, padding: '2px 10px', fontSize: 11,
							color: '#94a3b8', fontFamily: 'SF Mono, monospace',
						}}>
							🔍 "{search}"
						</span>
					)}
					{filterStatus && (
						<span style={{
							background: STATUS_CONFIG[filterStatus].bg,
							border: `1px solid ${STATUS_CONFIG[filterStatus].color}30`,
							borderRadius: 20, padding: '2px 10px', fontSize: 11,
							color: STATUS_CONFIG[filterStatus].color, fontFamily: 'SF Mono, monospace',
						}}>
							{STATUS_CONFIG[filterStatus].icon} {STATUS_CONFIG[filterStatus].label}
						</span>
					)}
					{filterPriority && (
						<span style={{
							background: PRIORITY_CONFIG[filterPriority].bg,
							border: `1px solid ${PRIORITY_CONFIG[filterPriority].color}30`,
							borderRadius: 20, padding: '2px 10px', fontSize: 11,
							color: PRIORITY_CONFIG[filterPriority].color,
						}}>
							{PRIORITY_CONFIG[filterPriority].dot} {PRIORITY_CONFIG[filterPriority].label}
						</span>
					)}
					{filterTag && (
						<span style={{
							background: '#242836', border: '1px solid #2e3347',
							borderRadius: 20, padding: '2px 10px', fontSize: 11,
							color: '#94a3b8', fontFamily: 'SF Mono, monospace',
						}}>
							#{filterTag}
						</span>
					)}
				</div>
			)}

			{/* Table */}
			<div style={{
				background: '#1a1d27', border: '1px solid #2e3347',
				borderRadius: 12, overflow: 'hidden',
			}}>
				<Table
					dataSource={filtered}
					columns={columns}
					rowKey='id'
					size='middle'
					scroll={{ x: 1100 }}
					rowClassName={rowClassName}
					pagination={{
						pageSize: 10,
						showSizeChanger: true,
						pageSizeOptions: ['5', '10', '20', '50'],
						showTotal: (total, range) => (
							<span style={{ fontSize: 11, color: '#475569', fontFamily: 'SF Mono, monospace' }}>
								{range[0]}-{range[1]} / {total} tasks
							</span>
						),
					}}
					locale={{ emptyText: (
						<div style={{ padding: '48px 0', color: '#334155', textAlign: 'center' }}>
							<div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
							<div style={{ fontFamily: 'SF Mono, monospace', fontSize: 12 }}>
								{hasFilter ? 'Không tìm thấy task nào phù hợp' : 'Chưa có task nào'}
							</div>
						</div>
					) }}
				/>
			</div>

			{/* Overdue row style */}
			<style>{`
				.tm-row-overdue > td {
					background: rgba(248,113,113,0.04) !important;
				}
				.tm-row-overdue:hover > td {
					background: rgba(248,113,113,0.08) !important;
				}
			`}</style>
		</div>
	);
};

export default DanhSach;
