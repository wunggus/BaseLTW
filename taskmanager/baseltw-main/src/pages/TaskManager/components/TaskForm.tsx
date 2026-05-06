import React, { useEffect } from 'react';
import {
	Modal, Form, Input, Select, DatePicker, Row, Col, Typography, Button,
} from 'antd';
import { PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';
import { PRIORITY_CONFIG, STATUS_CONFIG } from '@/models/taskmanager';
import '../style.less';

const { Option } = Select;
const { TextArea } = Input;
const { Text } = Typography;

const PREDEFINED_TAGS = [
	'Frontend', 'Backend', 'Design', 'Testing', 'DevOps',
	'Database', 'API', 'Bug Fix', 'Research', 'Documentation',
	'Performance', 'Security', 'Mobile', 'UI/UX', 'CI/CD',
	'Code Review', 'Infrastructure',
];

const TaskForm: React.FC = () => {
	const [form] = Form.useForm();
	const { visibleForm, editingTask, closeForm, addTask, updateTask, allTags } = useModel('taskmanager');
	const isEdit = !!(editingTask?.id && editingTask.name);

	useEffect(() => {
		if (!visibleForm) {
			form.resetFields();
			return;
		}
		if (isEdit && editingTask) {
			form.setFieldsValue({
				name: editingTask.name,
				description: editingTask.description,
				deadline: editingTask.deadline ? moment(editingTask.deadline) : null,
				priority: editingTask.priority,
				status: editingTask.status,
				tags: editingTask.tags,
			});
		} else {
			form.setFieldsValue({
				status: (editingTask as any)?.status || 'todo',
				priority: 'medium',
			});
		}
	}, [visibleForm, editingTask]);

	const handleFinish = (values: any) => {
		const taskData = {
			name: values.name.trim(),
			description: values.description?.trim() || '',
			deadline: values.deadline ? values.deadline.format('YYYY-MM-DD') : '',
			priority: values.priority as TaskManager.TPriority,
			status: values.status as TaskManager.TStatus,
			tags: values.tags || [],
		};

		if (isEdit) {
			updateTask(editingTask!.id, taskData);
		} else {
			addTask(taskData);
		}
		closeForm();
	};

	const allTagOptions = Array.from(new Set([...PREDEFINED_TAGS, ...allTags])).sort();

	return (
		<Modal
			open={visibleForm}
			onCancel={closeForm}
			className='tm-modal'
			title={
				<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
					<div style={{
						width: 34, height: 34, borderRadius: 9,
						background: 'rgba(52, 211, 153, 0.12)',
						border: '1px solid rgba(52, 211, 153, 0.3)',
						display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15,
					}}>
						{isEdit ? '✏️' : '➕'}
					</div>
					<div>
						<div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>
							{isEdit ? 'Chỉnh sửa task' : 'Tạo task mới'}
						</div>
						{isEdit && (
							<div style={{ color: '#64748b', fontSize: 11, fontFamily: 'SF Mono, monospace' }}>
								#{editingTask?.id?.slice(-8)}
							</div>
						)}
					</div>
				</div>
			}
			footer={
				<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
					<Button
						onClick={closeForm}
						style={{
							background: '#242836', borderColor: '#2e3347',
							color: '#94a3b8', borderRadius: 8,
						}}
					>
						Hủy
					</Button>
					<Button
						type='primary'
						icon={isEdit ? <SaveOutlined /> : <PlusOutlined />}
						onClick={() => form.submit()}
						style={{
							background: '#34d399', borderColor: '#34d399',
							color: '#0a1f17', fontWeight: 700, borderRadius: 8,
						}}
					>
						{isEdit ? 'Lưu thay đổi' : 'Tạo task'}
					</Button>
				</div>
			}
			width={560}
			destroyOnClose
		>
			<Form
				form={form}
				layout='vertical'
				onFinish={handleFinish}
				style={{ paddingTop: 8 }}
			>
				{/* Tên task */}
				<Form.Item
					name='name'
					label='Tên task'
					rules={[
						{ required: true, message: 'Vui lòng nhập tên task!' },
						{ max: 120, message: 'Tối đa 120 ký tự!' },
						{ whitespace: true, message: 'Tên task không được chỉ có khoảng trắng!' },
					]}
				>
					<Input
						placeholder='VD: Implement login page, Fix #42 pagination bug...'
						style={{ borderRadius: 8, fontSize: 14 }}
						maxLength={120}
						showCount
					/>
				</Form.Item>

				{/* Mô tả */}
				<Form.Item name='description' label='Mô tả'>
					<TextArea
						placeholder='Mô tả chi tiết công việc cần làm...'
						rows={3}
						style={{ borderRadius: 8, resize: 'none' }}
						maxLength={500}
						showCount
					/>
				</Form.Item>

				<Row gutter={14}>
					{/* Deadline */}
					<Col span={12}>
						<Form.Item
							name='deadline'
							label='Deadline'
							rules={[{ required: true, message: 'Vui lòng chọn deadline!' }]}
						>
							<DatePicker
								format='DD/MM/YYYY'
								placeholder='Chọn ngày...'
								disabledDate={(d) => d && d.isBefore(moment().subtract(1, 'day'))}
								style={{ borderRadius: 8, width: '100%' }}
								dropdownClassName='tm-datepicker-dropdown'
							/>
						</Form.Item>
					</Col>

					{/* Mức độ ưu tiên */}
					<Col span={12}>
						<Form.Item
							name='priority'
							label='Ưu tiên'
							rules={[{ required: true, message: 'Chọn mức độ ưu tiên!' }]}
						>
							<Select style={{ borderRadius: 8 }}>
								{(Object.entries(PRIORITY_CONFIG) as [TaskManager.TPriority, any][]).map(([key, cfg]) => (
									<Option key={key} value={key}>
										<span style={{ color: cfg.color, fontWeight: 600, fontFamily: 'SF Mono, monospace', fontSize: 12 }}>
											{cfg.dot} {cfg.label}
										</span>
									</Option>
								))}
							</Select>
						</Form.Item>
					</Col>
				</Row>

				{/* Trạng thái */}
				<Form.Item
					name='status'
					label='Trạng thái'
					rules={[{ required: true, message: 'Chọn trạng thái!' }]}
				>
					<Select style={{ borderRadius: 8 }}>
						{(Object.entries(STATUS_CONFIG) as [TaskManager.TStatus, any][]).map(([key, cfg]) => (
							<Option key={key} value={key}>
								<span style={{ color: cfg.color, fontWeight: 600, fontSize: 12 }}>
									{cfg.icon} {cfg.label}
								</span>
							</Option>
						))}
					</Select>
				</Form.Item>

				{/* Tags */}
				<Form.Item name='tags' label='Tags'>
					<Select
						mode='tags'
						placeholder='Chọn hoặc nhập tag...'
						style={{ borderRadius: 8 }}
						tokenSeparators={[',']}
						options={allTagOptions.map((t) => ({ label: t, value: t }))}
						maxTagCount={5}
					/>
				</Form.Item>
			</Form>
		</Modal>
	);
};

export default TaskForm;
