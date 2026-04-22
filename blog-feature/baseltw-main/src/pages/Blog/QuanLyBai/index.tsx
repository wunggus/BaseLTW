import React, { useState, useMemo } from 'react';
import {
	Table, Button, Input, Select, Space, Tag, Popconfirm, Modal,
	Form, Row, Col, Typography, message as antMsg, Tooltip, Badge,
	Switch, Divider,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
	PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
	EyeOutlined, CalendarOutlined, FileTextOutlined,
} from '@ant-design/icons';
import { useModel, history } from 'umi';
import moment from 'moment';
import type { IPost } from '@/models/blog';
import TinyEditor from '@/components/TinyEditor';
import '../style.less';

const { Text, Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const slugify = (str: string) =>
	str
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-');

// ─── Post Form Modal ──────────────────────────────────────────────────────────
const PostFormModal: React.FC<{
	open: boolean;
	onClose: () => void;
	editPost?: IPost;
}> = ({ open, onClose, editPost }) => {
	const [form] = Form.useForm();
	const { addPost, updatePost, isSlugExists, tags } = useModel('blog');
	const [content, setContent] = useState(editPost?.content || '');
	const isEdit = !!editPost;

	React.useEffect(() => {
		if (open) {
			if (editPost) {
				form.setFieldsValue({
					title: editPost.title,
					slug: editPost.slug,
					summary: editPost.summary,
					thumbnail: editPost.thumbnail,
					tags: editPost.tags,
					status: editPost.status,
				});
				setContent(editPost.content);
			} else {
				form.resetFields();
				setContent('');
			}
		}
	}, [open, editPost]);

	const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!isEdit) {
			form.setFieldValue('slug', slugify(e.target.value));
		}
	};

	const handleFinish = (values: any) => {
		if (!content.trim()) {
			antMsg.error('Vui lòng nhập nội dung bài viết!');
			return;
		}
		if (isSlugExists(values.slug, editPost?.id)) {
			antMsg.error(`Slug "${values.slug}" đã được dùng!`);
			return;
		}
		if (isEdit) {
			updatePost(editPost!.id, { ...values, content });
			antMsg.success('Đã cập nhật bài viết!');
		} else {
			addPost({ ...values, content, author: 'Nguyễn Minh Tuấn', authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog-author' });
			antMsg.success('Đã thêm bài viết mới!');
		}
		onClose();
	};

	return (
		<Modal
			open={open}
			onCancel={onClose}
			title={
				<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
					<div style={{
						width: 36, height: 36, borderRadius: 10,
						background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
						display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
					}}>
						{isEdit ? '✏️' : '📝'}
					</div>
					<div>
						<div style={{ fontWeight: 700, fontSize: 16, color: '#1a1a2e' }}>
							{isEdit ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}
						</div>
						{isEdit && <div style={{ fontSize: 12, color: '#999' }}>{editPost?.title}</div>}
					</div>
				</div>
			}
			width={900}
			footer={null}
			destroyOnClose
			styles={{ body: { maxHeight: '80vh', overflowY: 'auto', paddingBottom: 0 } }}
		>
			<Form form={form} layout='vertical' onFinish={handleFinish} style={{ paddingTop: 8 }}>
				<Row gutter={16}>
					<Col xs={24} md={16}>
						<Form.Item
							name='title'
							label={<Text strong>Tiêu đề *</Text>}
							rules={[
								{ required: true, message: 'Vui lòng nhập tiêu đề!' },
								{ max: 150, message: 'Tiêu đề tối đa 150 ký tự!' },
							]}
						>
							<Input
								placeholder='Nhập tiêu đề bài viết...'
								style={{ borderRadius: 8, fontSize: 15 }}
								onChange={handleTitleChange}
							/>
						</Form.Item>
					</Col>
					<Col xs={24} md={8}>
						<Form.Item
							name='status'
							label={<Text strong>Trạng thái</Text>}
							initialValue='draft'
						>
							<Select style={{ borderRadius: 8 }}>
								<Option value='draft'>📄 Nháp</Option>
								<Option value='published'>✅ Đã đăng</Option>
							</Select>
						</Form.Item>
					</Col>

					<Col xs={24} md={12}>
						<Form.Item
							name='slug'
							label={<Text strong>Slug *</Text>}
							rules={[
								{ required: true, message: 'Vui lòng nhập slug!' },
								{ pattern: /^[a-z0-9-]+$/, message: 'Slug chỉ gồm chữ thường, số và dấu -' },
							]}
							extra={<Text type='secondary' style={{ fontSize: 11 }}>URL: /blog/bai-viet/<strong>slug</strong></Text>}
						>
							<Input placeholder='vd: hieu-sau-react-hooks' style={{ borderRadius: 8 }} />
						</Form.Item>
					</Col>
					<Col xs={24} md={12}>
						<Form.Item
							name='thumbnail'
							label={<Text strong>Ảnh đại diện (URL)</Text>}
							rules={[{ type: 'url', message: 'URL không hợp lệ!' }]}
						>
							<Input placeholder='https://images.unsplash.com/...' style={{ borderRadius: 8 }} />
						</Form.Item>
					</Col>

					<Col span={24}>
						<Form.Item
							name='tags'
							label={<Text strong>Thẻ tag</Text>}
						>
							<Select
								mode='multiple'
								placeholder='Chọn thẻ cho bài viết'
								style={{ borderRadius: 8 }}
								optionFilterProp='children'
							>
								{tags.map((tag) => (
									<Option key={tag.id} value={tag.id}>
										<span style={{
											width: 10, height: 10, borderRadius: '50%',
											background: tag.color, display: 'inline-block', marginRight: 8,
										}} />
										{tag.name}
									</Option>
								))}
							</Select>
						</Form.Item>
					</Col>

					<Col span={24}>
						<Form.Item
							name='summary'
							label={<Text strong>Tóm tắt *</Text>}
							rules={[
								{ required: true, message: 'Vui lòng nhập tóm tắt!' },
								{ max: 300, message: 'Tóm tắt tối đa 300 ký tự!' },
							]}
						>
							<TextArea
								placeholder='Mô tả ngắn về bài viết (hiển thị trên trang chủ)...'
								rows={3} showCount maxLength={300}
								style={{ borderRadius: 8 }}
							/>
						</Form.Item>
					</Col>

					<Col span={24}>
						<Form.Item label={<Text strong>Nội dung bài viết *</Text>}>
							<div style={{ border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
								<TinyEditor
									value={content}
									onChange={setContent}
									height={400}
									stickyToolbar={false}
								/>
							</div>
						</Form.Item>
					</Col>
				</Row>

				<div style={{
					display: 'flex', justifyContent: 'flex-end', gap: 10,
					padding: '16px 0 8px', position: 'sticky', bottom: 0,
					background: 'white', borderTop: '1px solid #f0f0f0',
				}}>
					<Button onClick={onClose} style={{ borderRadius: 8 }}>Hủy</Button>
					<Button
						htmlType='submit' type='primary'
						style={{ borderRadius: 8, background: '#1a1a2e', borderColor: '#1a1a2e', fontWeight: 600 }}
					>
						{isEdit ? '💾 Lưu thay đổi' : '📝 Đăng bài'}
					</Button>
				</div>
			</Form>
		</Modal>
	);
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const QuanLyBai: React.FC = () => {
	const { posts, tags, deletePost, getTagById } = useModel('blog');
	const [search, setSearch] = useState('');
	const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'published'>('all');
	const [formOpen, setFormOpen] = useState(false);
	const [editPost, setEditPost] = useState<IPost | undefined>();

	const filtered = useMemo(() => {
		let list = [...posts];
		if (search) list = list.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));
		if (filterStatus !== 'all') list = list.filter((p) => p.status === filterStatus);
		return list;
	}, [posts, search, filterStatus]);

	const openCreate = () => { setEditPost(undefined); setFormOpen(true); };
	const openEdit = (post: IPost) => { setEditPost(post); setFormOpen(true); };

	const handleDelete = (id: string) => {
		deletePost(id);
		antMsg.success('Đã xóa bài viết!');
	};

	const columns: ColumnsType<IPost> = [
		{
			title: 'Bài viết',
			key: 'title',
			render: (_, r) => (
				<div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
					<img
						src={r.thumbnail}
						style={{ width: 60, height: 48, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
						alt=''
					/>
					<div style={{ minWidth: 0 }}>
						<div style={{
							fontWeight: 600, fontSize: 14, color: '#1a1a2e',
							display: '-webkit-box', WebkitLineClamp: 2,
							WebkitBoxOrient: 'vertical', overflow: 'hidden',
						}}>
							{r.title}
						</div>
						<div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>/{r.slug}</div>
					</div>
				</div>
			),
			width: 320,
		},
		{
			title: 'Trạng thái',
			dataIndex: 'status',
			key: 'status',
			width: 120,
			align: 'center',
			render: (v: string) => (
				<span className={v === 'published' ? 'status-published' : 'status-draft'}>
					{v === 'published' ? '✅ Đã đăng' : '📄 Nháp'}
				</span>
			),
		},
		{
			title: 'Thẻ',
			dataIndex: 'tags',
			key: 'tags',
			width: 180,
			render: (tagIds: string[]) => (
				<div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
					{tagIds.slice(0, 3).map((id) => {
						const t = getTagById(id);
						return t ? (
							<span key={id} style={{
								background: `${t.color}20`, color: t.color,
								padding: '1px 7px', borderRadius: 20, fontSize: 11, fontWeight: 600,
							}}>
								{t.name}
							</span>
						) : null;
					})}
					{tagIds.length > 3 && <span style={{ fontSize: 11, color: '#999' }}>+{tagIds.length - 3}</span>}
				</div>
			),
		},
		{
			title: 'Lượt xem',
			dataIndex: 'views',
			key: 'views',
			width: 100,
			align: 'center',
			sorter: (a, b) => a.views - b.views,
			render: (v: number) => (
				<span style={{ fontWeight: 600, color: v > 3000 ? '#e63946' : '#1a1a2e' }}>
					<EyeOutlined style={{ marginRight: 4, fontSize: 12 }} />
					{v.toLocaleString()}
				</span>
			),
		},
		{
			title: 'Ngày tạo',
			dataIndex: 'createdAt',
			key: 'createdAt',
			width: 110,
			align: 'center',
			sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
			render: (v: string) => (
				<Text type='secondary' style={{ fontSize: 12 }}>
					{moment(v).format('DD/MM/YYYY')}
				</Text>
			),
		},
		{
			title: 'Thao tác',
			key: 'action',
			width: 120,
			align: 'center',
			fixed: 'right',
			render: (_, r) => (
				<Space size={4}>
					<Tooltip title='Xem bài'>
						<Button
							type='text' size='small' icon={<EyeOutlined />}
							onClick={() => history.push(`/blog/bai-viet/${r.slug}`)}
							style={{ color: '#1677ff', borderRadius: 6 }}
						/>
					</Tooltip>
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
								<div style={{ fontWeight: 600, marginBottom: 4 }}>Xóa bài viết này?</div>
								<div style={{ fontSize: 12, color: '#999', maxWidth: 220 }}>"{r.title.slice(0, 50)}..."</div>
							</div>
						}
						onConfirm={() => handleDelete(r.id)}
						okText='Xóa'
						cancelText='Hủy'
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

	const stats = {
		total: posts.length,
		published: posts.filter((p) => p.status === 'published').length,
		draft: posts.filter((p) => p.status === 'draft').length,
		totalViews: posts.reduce((s, p) => s + p.views, 0),
	};

	return (
		<div className='blog-content blog-admin'>
			{/* Header */}
			<div className='admin-header'>
				<div>
					<div className='admin-title'>📝 Quản lý bài viết</div>
					<div className='admin-subtitle'>Tạo, chỉnh sửa và quản lý tất cả bài viết trên blog</div>
				</div>
				<Button
					type='default' size='large' icon={<PlusOutlined />}
					onClick={openCreate}
					style={{
						borderRadius: 10, fontWeight: 700, background: 'white',
						color: '#1a1a2e', border: 'none', height: 42,
					}}
				>
					Thêm bài mới
				</Button>
			</div>

			{/* Stats row */}
			<Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
				{[
					{ label: 'Tổng bài viết', value: stats.total, color: '#1a1a2e', icon: '📄' },
					{ label: 'Đã đăng', value: stats.published, color: '#15803d', icon: '✅' },
					{ label: 'Bản nháp', value: stats.draft, color: '#854d0e', icon: '📋' },
					{ label: 'Tổng lượt xem', value: stats.totalViews.toLocaleString(), color: '#e63946', icon: '👁️' },
				].map((s) => (
					<Col xs={12} md={6} key={s.label}>
						<div style={{
							background: 'white', borderRadius: 12, padding: '16px 20px',
							border: '1px solid #e8e4dc', borderTop: `3px solid ${s.color}`,
						}}>
							<div style={{ fontSize: 24, marginBottom: 4 }}>{s.icon}</div>
							<div style={{ fontSize: 26, fontWeight: 800, color: s.color, fontFamily: 'Georgia, serif', lineHeight: 1 }}>
								{s.value}
							</div>
							<div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>{s.label}</div>
						</div>
					</Col>
				))}
			</Row>

			{/* Filters */}
			<div style={{
				background: 'white', border: '1px solid #e8e4dc',
				borderRadius: 12, padding: '16px 20px', marginBottom: 20,
				display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center',
			}}>
				<Input
					prefix={<SearchOutlined />}
					placeholder='Tìm theo tiêu đề...'
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					style={{ width: 280, borderRadius: 8 }}
					allowClear
				/>
				<Select
					value={filterStatus}
					onChange={setFilterStatus}
					style={{ width: 160, borderRadius: 8 }}
				>
					<Option value='all'>📂 Tất cả trạng thái</Option>
					<Option value='published'>✅ Đã đăng</Option>
					<Option value='draft'>📄 Nháp</Option>
				</Select>
				<Text type='secondary' style={{ fontSize: 13, marginLeft: 'auto' }}>
					Hiển thị <strong>{filtered.length}</strong> / {posts.length} bài viết
				</Text>
			</div>

			{/* Table */}
			<div style={{ background: 'white', borderRadius: 12, border: '1px solid #e8e4dc', overflow: 'hidden' }}>
				<Table
					dataSource={filtered}
					columns={columns}
					rowKey='id'
					scroll={{ x: 980 }}
					size='middle'
					pagination={{
						pageSize: 8,
						showSizeChanger: true,
						pageSizeOptions: ['5', '8', '15'],
						showTotal: (total, range) => (
							<Text type='secondary' style={{ fontSize: 12 }}>
								{range[0]}-{range[1]} / {total} bài viết
							</Text>
						),
					}}
					locale={{ emptyText: '🔍 Không tìm thấy bài viết nào phù hợp' }}
				/>
			</div>

			{/* Form Modal */}
			<PostFormModal
				open={formOpen}
				onClose={() => setFormOpen(false)}
				editPost={editPost}
			/>
		</div>
	);
};

export default QuanLyBai;
