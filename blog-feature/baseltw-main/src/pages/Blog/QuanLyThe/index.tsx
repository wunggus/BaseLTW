import React, { useState } from 'react';
import {
	Table, Button, Input, Modal, Form, Row, Col, Typography, Popconfirm,
	message as antMsg, Tooltip, Space, Badge, ColorPicker, Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, TagOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import type { ITag } from '@/models/blog';
import '../style.less';

const { Text } = Typography;

const TAG_PRESET_COLORS = [
	'#e63946', '#f4a261', '#2a9d8f', '#264653', '#457b9d',
	'#61dafb', '#3178c6', '#339933', '#1572b6', '#ff7262',
	'#ee0000', '#f59e0b', '#336791', '#8b5cf6', '#06b6d4',
];

// ─── Tag Form Modal ───────────────────────────────────────────────────────────
const TagModal: React.FC<{
	open: boolean;
	onClose: () => void;
	editTag?: ITag;
}> = ({ open, onClose, editTag }) => {
	const [form] = Form.useForm();
	const { addTag, updateTag } = useModel('blog');
	const [color, setColor] = useState(editTag?.color || '#e63946');
	const isEdit = !!editTag;

	React.useEffect(() => {
		if (open) {
			if (editTag) {
				form.setFieldsValue({ name: editTag.name, slug: editTag.slug });
				setColor(editTag.color);
			} else {
				form.resetFields();
				setColor(TAG_PRESET_COLORS[Math.floor(Math.random() * TAG_PRESET_COLORS.length)]);
			}
		}
	}, [open, editTag]);

	const slugify = (str: string) =>
		str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

	const handleFinish = (values: any) => {
		const result = isEdit
			? updateTag(editTag!.id, { ...values, color })
			: addTag({ ...values, color });

		if (result.ok) {
			antMsg.success(result.message);
			onClose();
		} else {
			antMsg.error(result.message);
		}
	};

	return (
		<Modal
			open={open}
			onCancel={onClose}
			title={
				<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
					<div style={{
						width: 36, height: 36, borderRadius: 10,
						background: color, display: 'flex', alignItems: 'center',
						justifyContent: 'center', fontSize: 16,
					}}>
						🏷️
					</div>
					<div style={{ fontWeight: 700, fontSize: 16, color: '#1a1a2e' }}>
						{isEdit ? 'Chỉnh sửa thẻ' : 'Thêm thẻ mới'}
					</div>
				</div>
			}
			onOk={() => form.submit()}
			okText={isEdit ? 'Lưu' : 'Thêm'}
			cancelText='Hủy'
			okButtonProps={{ style: { borderRadius: 8, background: '#1a1a2e', borderColor: '#1a1a2e' } }}
			cancelButtonProps={{ style: { borderRadius: 8 } }}
			width={440}
			destroyOnClose
		>
			{/* Preview */}
			<div style={{
				background: '#f5f5f0', borderRadius: 10, padding: '14px 18px',
				marginBottom: 20, textAlign: 'center',
			}}>
				<Text type='secondary' style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Xem trước</Text>
				<span
					style={{
						background: `${color}20`, color, padding: '5px 16px',
						borderRadius: 20, fontSize: 14, fontWeight: 600,
						display: 'inline-block',
					}}
				>
					{form.getFieldValue('name') || 'Tên thẻ'} tag
				</span>
			</div>

			<Form form={form} layout='vertical' onFinish={handleFinish} onValuesChange={(changed) => {
				if (changed.name && !isEdit) form.setFieldValue('slug', slugify(changed.name));
			}}>
				<Form.Item
					name='name'
					label={<Text strong>Tên thẻ *</Text>}
					rules={[
						{ required: true, message: 'Vui lòng nhập tên thẻ!' },
						{ max: 30, message: 'Tên thẻ tối đa 30 ký tự!' },
					]}
				>
					<Input placeholder='VD: React, TypeScript...' style={{ borderRadius: 8 }} maxLength={30} showCount />
				</Form.Item>

				<Form.Item
					name='slug'
					label={<Text strong>Slug *</Text>}
					rules={[
						{ required: true, message: 'Vui lòng nhập slug!' },
						{ pattern: /^[a-z0-9-]+$/, message: 'Slug chỉ gồm chữ thường, số và dấu -' },
					]}
				>
					<Input placeholder='vd: react, typescript' style={{ borderRadius: 8 }} />
				</Form.Item>

				<Form.Item label={<Text strong>Màu sắc</Text>}>
					<div>
						<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
							{TAG_PRESET_COLORS.map((c) => (
								<div
									key={c}
									onClick={() => setColor(c)}
									style={{
										width: 28, height: 28, borderRadius: '50%',
										background: c, cursor: 'pointer',
										border: color === c ? '3px solid #1a1a2e' : '2px solid white',
										boxShadow: color === c ? '0 0 0 1px #1a1a2e' : '0 1px 3px rgba(0,0,0,0.15)',
										transition: 'all 0.15s',
									}}
								/>
							))}
						</div>
						<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
							<Input
								value={color}
								onChange={(e) => setColor(e.target.value)}
								style={{ width: 120, borderRadius: 8, fontFamily: 'monospace' }}
								maxLength={7}
							/>
							<div style={{ width: 32, height: 32, borderRadius: 8, background: color, border: '1px solid #e8e4dc' }} />
						</div>
					</div>
				</Form.Item>
			</Form>
		</Modal>
	);
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const QuanLyThe: React.FC = () => {
	const { tags, deleteTag, getTagUsageCount, publishedPosts } = useModel('blog');
	const [modalOpen, setModalOpen] = useState(false);
	const [editTag, setEditTag] = useState<ITag | undefined>();
	const [search, setSearch] = useState('');

	const openCreate = () => { setEditTag(undefined); setModalOpen(true); };
	const openEdit = (tag: ITag) => { setEditTag(tag); setModalOpen(true); };

	const handleDelete = (tag: ITag) => {
		const result = deleteTag(tag.id);
		if (result.ok) antMsg.success(result.message);
		else antMsg.error(result.message);
	};

	const filtered = tags.filter((t) =>
		!search || t.name.toLowerCase().includes(search.toLowerCase())
	);

	const tagWithCounts = filtered.map((t) => ({
		...t,
		usageCount: getTagUsageCount(t.id),
	})).sort((a, b) => b.usageCount - a.usageCount);

	const columns: ColumnsType<typeof tagWithCounts[0]> = [
		{
			title: 'STT',
			key: 'stt',
			width: 56,
			align: 'center',
			render: (_, __, i) => <Text type='secondary' style={{ fontSize: 12 }}>{i + 1}</Text>,
		},
		{
			title: 'Thẻ',
			key: 'tag',
			render: (_, r) => (
				<span style={{
					background: `${r.color}20`, color: r.color,
					padding: '4px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600,
					display: 'inline-flex', alignItems: 'center', gap: 6,
				}}>
					<span style={{ width: 8, height: 8, borderRadius: '50%', background: r.color }} />
					{r.name}
				</span>
			),
			width: 160,
		},
		{
			title: 'Slug',
			dataIndex: 'slug',
			key: 'slug',
			render: (v: string) => <Text code style={{ fontSize: 12 }}>{v}</Text>,
			width: 160,
		},
		{
			title: 'Màu',
			dataIndex: 'color',
			key: 'color',
			width: 100,
			align: 'center',
			render: (v: string) => (
				<div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
					<div style={{ width: 20, height: 20, borderRadius: '50%', background: v, border: '1px solid #e8e4dc' }} />
					<Text code style={{ fontSize: 11 }}>{v}</Text>
				</div>
			),
		},
		{
			title: 'Số bài viết',
			dataIndex: 'usageCount',
			key: 'usageCount',
			width: 120,
			align: 'center',
			sorter: (a, b) => a.usageCount - b.usageCount,
			render: (v: number) => (
				<Badge
					count={v}
					style={{
						backgroundColor: v === 0 ? '#f0f0f0' : v > 3 ? '#e63946' : '#1a1a2e',
						color: v === 0 ? '#999' : 'white',
						fontSize: 12, fontWeight: 700,
					}}
					overflowCount={99}
					showZero
				/>
			),
		},
		{
			title: 'Thao tác',
			key: 'action',
			width: 100,
			align: 'center',
			render: (_, r) => (
				<Space size={4}>
					<Tooltip title='Chỉnh sửa'>
						<Button
							type='text' size='small' icon={<EditOutlined />}
							onClick={() => openEdit(r)}
							style={{ color: '#1a1a2e', borderRadius: 6 }}
						/>
					</Tooltip>
					<Popconfirm
						title={
							<div>
								<div style={{ fontWeight: 600, marginBottom: 4 }}>Xóa thẻ "{r.name}"?</div>
								{r.usageCount > 0 && (
									<div style={{ fontSize: 12, color: '#ff4d4f' }}>
										⚠️ Đang được dùng trong {r.usageCount} bài viết!
									</div>
								)}
							</div>
						}
						onConfirm={() => handleDelete(r)}
						okText='Xóa'
						cancelText='Hủy'
						okButtonProps={{ danger: true }}
						disabled={r.usageCount > 0}
					>
						<Tooltip title={r.usageCount > 0 ? `Không thể xóa (${r.usageCount} bài đang dùng)` : 'Xóa'}>
							<Button
								type='text' size='small' danger icon={<DeleteOutlined />}
								style={{ borderRadius: 6, opacity: r.usageCount > 0 ? 0.3 : 1 }}
								disabled={r.usageCount > 0}
							/>
						</Tooltip>
					</Popconfirm>
				</Space>
			),
		},
	];

	return (
		<div className='blog-content blog-admin'>
			{/* Header */}
			<div className='admin-header'>
				<div>
					<div className='admin-title'>🏷️ Quản lý thẻ</div>
					<div className='admin-subtitle'>Tạo và quản lý thẻ phân loại bài viết</div>
				</div>
				<Button
					type='default' size='large' icon={<PlusOutlined />}
					onClick={openCreate}
					style={{
						borderRadius: 10, fontWeight: 700, background: 'white',
						color: '#1a1a2e', border: 'none', height: 42,
					}}
				>
					Thêm thẻ mới
				</Button>
			</div>

			{/* Tag cloud preview */}
			<div style={{
				background: 'white', border: '1px solid #e8e4dc',
				borderRadius: 12, padding: '20px 24px', marginBottom: 24,
			}}>
				<Text strong style={{ fontSize: 14, display: 'block', marginBottom: 14, color: '#1a1a2e' }}>
					Preview thẻ ({tags.length} thẻ)
				</Text>
				<div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
					{tags.map((tag) => {
						const count = getTagUsageCount(tag.id);
						return (
							<div key={tag.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
								<span style={{
									background: `${tag.color}20`, color: tag.color,
									padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600,
								}}>
									{tag.name}
								</span>
								<span style={{
									background: '#f5f5f0', color: '#999', fontSize: 10,
									padding: '2px 6px', borderRadius: 20, fontWeight: 700,
								}}>
									{count}
								</span>
							</div>
						);
					})}
				</div>
			</div>

			{/* Search */}
			<div style={{
				background: 'white', border: '1px solid #e8e4dc',
				borderRadius: 12, padding: '14px 20px', marginBottom: 16,
			}}>
				<Input
					prefix={<TagOutlined />}
					placeholder='Tìm thẻ theo tên...'
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					style={{ width: 280, borderRadius: 8 }}
					allowClear
				/>
			</div>

			{/* Table */}
			<div style={{ background: 'white', borderRadius: 12, border: '1px solid #e8e4dc', overflow: 'hidden' }}>
				<Table
					dataSource={tagWithCounts}
					columns={columns}
					rowKey='id'
					size='middle'
					pagination={{ pageSize: 10 }}
					locale={{ emptyText: '🏷️ Chưa có thẻ nào' }}
				/>
			</div>

			{/* Modal */}
			<TagModal
				open={modalOpen}
				onClose={() => setModalOpen(false)}
				editTag={editTag}
			/>
		</div>
	);
};

export default QuanLyThe;
