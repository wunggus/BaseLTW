import React, { useMemo } from 'react';
import { Button, Tooltip, Popconfirm, message as antMsg } from 'antd';
import {
	PlusOutlined, EditOutlined, DeleteOutlined, ClockCircleOutlined,
} from '@ant-design/icons';
import {
	DragDropContext, Droppable, Draggable,
	type DropResult,
} from 'react-beautiful-dnd';
import { useModel } from 'umi';
import moment from 'moment';
import { STATUS_CONFIG, PRIORITY_CONFIG, isOverdue } from '@/models/taskmanager';
import '../style.less';

// ─── Task Card ────────────────────────────────────────────────────────────────
const KanbanCard: React.FC<{
	task: TaskManager.ITask;
	index: number;
	onEdit: () => void;
	onDelete: () => void;
}> = ({ task, index, onEdit, onDelete }) => {
	const pri = PRIORITY_CONFIG[task.priority];
	const over = isOverdue(task);
	const daysLeft = moment(task.deadline).diff(moment(), 'days');

	const deadlineClass = over ? 'overdue' : daysLeft <= 2 ? 'soon' : 'normal';
	const deadlineText = over
		? `⚠ Quá hạn ${Math.abs(daysLeft)}d`
		: daysLeft === 0
		? '🔥 Hôm nay'
		: daysLeft === 1
		? '⚡ Ngày mai'
		: `${moment(task.deadline).format('DD/MM')}`;

	return (
		<Draggable draggableId={task.id} index={index}>
			{(provided, snapshot) => (
				<div
					ref={provided.innerRef}
					{...provided.draggableProps}
					{...provided.dragHandleProps}
					className={`tm-task-card ${snapshot.isDragging ? 'is-dragging' : ''}`}
				>
					{/* Priority bar */}
					<div
						className='tm-task-card-priority-bar'
						style={{ background: pri.color }}
					/>

					{/* Name */}
					<div className='tm-task-card-name'>{task.name}</div>

					{/* Description */}
					{task.description && (
						<div className='tm-task-card-desc'>{task.description}</div>
					)}

					{/* Tags */}
					{task.tags.length > 0 && (
						<div className='tm-task-card-tags'>
							{task.tags.slice(0, 3).map((tag) => (
								<span key={tag} className='tm-tag'>{tag}</span>
							))}
							{task.tags.length > 3 && (
								<span className='tm-tag' style={{ color: '#64748b' }}>
									+{task.tags.length - 3}
								</span>
							)}
						</div>
					)}

					{/* Footer */}
					<div className='tm-task-card-footer'>
						<div className={`tm-task-card-deadline ${deadlineClass}`}>
							<ClockCircleOutlined style={{ fontSize: 11 }} />
							<span style={{ fontFamily: 'SF Mono, monospace', fontSize: 11 }}>
								{deadlineText}
							</span>
						</div>
						<div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
							<span
								className='tm-priority'
								style={{ background: pri.bg, color: pri.color, fontSize: 10, padding: '1px 6px' }}
							>
								{pri.dot}
							</span>
							<div className='tm-task-card-actions'>
								<Tooltip title='Sửa'>
									<button
										onClick={(e) => { e.stopPropagation(); onEdit(); }}
										style={{
											background: 'none', border: 'none', cursor: 'pointer',
											color: '#475569', padding: '3px 5px', borderRadius: 4,
											transition: 'color 0.15s',
										}}
										onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
										onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')}
									>
										<EditOutlined style={{ fontSize: 12 }} />
									</button>
								</Tooltip>
								<Popconfirm
									title='Xóa task này?'
									onConfirm={(e) => { e?.stopPropagation(); onDelete(); }}
									okText='Xóa'
									cancelText='Hủy'
									okButtonProps={{ danger: true }}
									overlayStyle={{ zIndex: 9999 }}
								>
									<button
										onClick={(e) => e.stopPropagation()}
										style={{
											background: 'none', border: 'none', cursor: 'pointer',
											color: '#475569', padding: '3px 5px', borderRadius: 4,
											transition: 'color 0.15s',
										}}
										onMouseEnter={(e) => (e.currentTarget.style.color = '#f87171')}
										onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')}
									>
										<DeleteOutlined style={{ fontSize: 12 }} />
									</button>
								</Popconfirm>
							</div>
						</div>
					</div>
				</div>
			)}
		</Draggable>
	);
};

// ─── Column ───────────────────────────────────────────────────────────────────
const KanbanColumn: React.FC<{
	status: TaskManager.TStatus;
	tasks: TaskManager.ITask[];
	onAddTask: () => void;
	onEditTask: (task: TaskManager.ITask) => void;
	onDeleteTask: (id: string) => void;
}> = ({ status, tasks, onAddTask, onEditTask, onDeleteTask }) => {
	const cfg = STATUS_CONFIG[status];

	return (
		<div className='tm-kanban-col'>
			{/* Header */}
			<div className='tm-kanban-col-header'>
				<div className='col-title'>
					<div style={{
						width: 8, height: 8, borderRadius: '50%',
						background: cfg.color,
					}} />
					<span style={{ color: cfg.color }}>{cfg.icon}</span>
					<span style={{ color: cfg.color, fontSize: 12 }}>{cfg.label}</span>
				</div>
				<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
					<span
						className='col-count'
						style={{
							background: `${cfg.color}18`,
							color: cfg.color,
						}}
					>
						{tasks.length}
					</span>
					<Tooltip title={`Thêm vào "${cfg.label}"`}>
						<button
							onClick={onAddTask}
							style={{
								background: 'none', border: 'none', cursor: 'pointer',
								color: '#475569', padding: '3px 5px', borderRadius: 4,
								transition: 'color 0.15s', fontSize: 14,
							}}
							onMouseEnter={(e) => (e.currentTarget.style.color = cfg.color)}
							onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')}
						>
							<PlusOutlined />
						</button>
					</Tooltip>
				</div>
			</div>

			{/* Drop zone */}
			<Droppable droppableId={status}>
				{(provided, snapshot) => (
					<div
						ref={provided.innerRef}
						{...provided.droppableProps}
						className='tm-kanban-col-body'
						style={{
							background: snapshot.isDraggingOver ? `${cfg.color}06` : undefined,
							transition: 'background 0.2s',
							minHeight: 200,
						}}
					>
						{tasks.length === 0 && !snapshot.isDraggingOver && (
							<div style={{
								textAlign: 'center', padding: '32px 16px',
								color: '#334155', fontSize: 12, fontFamily: 'SF Mono, monospace',
							}}>
								<div style={{ fontSize: 24, marginBottom: 8, opacity: 0.4 }}>{cfg.icon}</div>
								<div>Kéo task vào đây</div>
							</div>
						)}
						{tasks.map((task, index) => (
							<KanbanCard
								key={task.id}
								task={task}
								index={index}
								onEdit={() => onEditTask(task)}
								onDelete={() => onDeleteTask(task.id)}
							/>
						))}
						{provided.placeholder}
					</div>
				)}
			</Droppable>
		</div>
	);
};

// ─── Main Kanban Page ─────────────────────────────────────────────────────────
const KanbanBoard: React.FC = () => {
	const {
		tasks, setTasks, getTasksByStatus, moveTask,
		openCreate, openEdit, deleteTask,
	} = useModel('taskmanager');

	const columns = useMemo(
		() => (['todo', 'in_progress', 'done'] as TaskManager.TStatus[]).map((s) => ({
			status: s,
			tasks: getTasksByStatus(s),
		})),
		[tasks],
	);

	const onDragEnd = (result: DropResult) => {
		const { destination, source, draggableId } = result;
		if (!destination) return;
		if (destination.droppableId === source.droppableId && destination.index === source.index) return;

		const newStatus = destination.droppableId as TaskManager.TStatus;
		const oldStatus = source.droppableId as TaskManager.TStatus;

		if (newStatus !== oldStatus) {
			// Move to different column
			moveTask(draggableId, newStatus);
			antMsg.success({
				content: `Đã chuyển sang "${STATUS_CONFIG[newStatus].label}"`,
				duration: 1.5,
				style: {
					background: '#1a1d27', color: '#34d399',
					border: '1px solid #2e3347', borderRadius: 8,
				},
			});
		} else {
			// Reorder within same column
			const colTasks = [...getTasksByStatus(oldStatus)];
			const [moved] = colTasks.splice(source.index, 1);
			colTasks.splice(destination.index, 0, moved);

			// Rebuild tasks array preserving other column order
			const otherTasks = tasks.filter((t) => t.status !== oldStatus);
			setTasks([...otherTasks, ...colTasks]);
		}
	};

	const handleDelete = (id: string) => {
		deleteTask(id);
		antMsg.success({ content: 'Đã xóa task', duration: 1.5 });
	};

	return (
		<div className='tm-page'>
			{/* Header */}
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
				<div>
					<h2 className='tm-section-title'>Kanban Board</h2>
					<p className='tm-section-sub'>
						Kéo thả task giữa các cột để cập nhật trạng thái —{' '}
						<span style={{ fontFamily: 'SF Mono, monospace', color: '#34d399' }}>
							{tasks.filter((t) => t.status !== 'done').length}
						</span>{' '}
						task đang hoạt động
					</p>
				</div>
				<div style={{ display: 'flex', gap: 8 }}>
					{(['todo', 'in_progress', 'done'] as TaskManager.TStatus[]).map((s) => {
						const cfg = STATUS_CONFIG[s];
						const count = getTasksByStatus(s).length;
						return (
							<div
								key={s}
								style={{
									padding: '4px 12px', borderRadius: 20,
									background: `${cfg.color}12`, border: `1px solid ${cfg.color}30`,
									fontSize: 11, fontFamily: 'SF Mono, monospace',
									color: cfg.color, fontWeight: 600,
								}}
							>
								{count}
							</div>
						);
					})}
				</div>
			</div>

			{/* Board */}
			<DragDropContext onDragEnd={onDragEnd}>
				<div className='tm-kanban'>
					{columns.map(({ status, tasks: colTasks }) => (
						<KanbanColumn
							key={status}
							status={status}
							tasks={colTasks}
							onAddTask={() => openCreate(status)}
							onEditTask={openEdit}
							onDeleteTask={handleDelete}
						/>
					))}
				</div>
			</DragDropContext>

			{/* Hint */}
			<div style={{
				textAlign: 'center', marginTop: 24,
				color: '#334155', fontSize: 11,
				fontFamily: 'SF Mono, monospace',
			}}>
				✦ Kéo thả để chuyển trạng thái · Hover để hiện nút sửa/xóa
			</div>
		</div>
	);
};

export default KanbanBoard;
