import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, InputNumber } from 'antd';
import { useModel } from 'umi';
import { DANH_SACH_NGUOI_PHU_TRACH } from '@/models/phonghoc';
import { LOAI_PHONG_CONFIG } from '@/models/phonghoc';

const { Option } = Select;

const FormPhongHoc: React.FC = () => {
	const [form] = Form.useForm();
	const {
	data,
	visibleForm,
	closeForm,
	record,
	isEdit,
	themPhong,
	capNhatPhong,
} = useModel('phonghoc');

	useEffect(() => {
		if (visibleForm && record) {
			form.setFieldsValue(record);
		} else {
			form.resetFields();
		}
	}, [visibleForm, record]);

	const handleOk = async () => {
	try {
		const values = await form.validateFields();

		// trim input
		values.maPhong = values.maPhong.trim();
		values.tenPhong = values.tenPhong.trim();

		// check duplicate maPhong
		const isDuplicateMa = data.some(
			(item) =>
				item.maPhong === values.maPhong &&
				(!isEdit || item.id !== record?.id),
		);

		if (isDuplicateMa) {
			form.setFields([
				{
					name: 'maPhong',
					errors: ['Mã phòng đã tồn tại'],
				},
			]);
			return;
		}

		// check duplicate tenPhong
		const isDuplicateTen = data.some(
			(item) =>
				item.tenPhong === values.tenPhong &&
				(!isEdit || item.id !== record?.id),
		);

		if (isDuplicateTen) {
			form.setFields([
				{
					name: 'tenPhong',
					errors: ['Tên phòng đã tồn tại'],
				},
			]);
			return;
		}

		if (isEdit) capNhatPhong(values);
		else themPhong(values);

		closeForm();
	} catch (err) {}
};

	return (
	<Modal
		visible={visibleForm}
		onCancel={closeForm}
		onOk={handleOk}
		title={isEdit ? 'Cập nhật' : 'Thêm mới'}
	>
		<Form form={form} layout="vertical">
			<Form.Item
	name="maPhong"
	label="Mã phòng"
	rules={[{ required: true, message: 'Không được để trống mã phòng' }]}
>
				<Input />
			</Form.Item>

		<Form.Item
	name="tenPhong"
	label="Tên phòng"
	rules={[{ required: true, message: 'Không được để trống tên phòng' }]}
>
				<Input />
			</Form.Item>

			<Form.Item name="soChoNgoi" label="Số chỗ ngồi">
				<InputNumber style={{ width: '100%' }} />
			</Form.Item>
            
<Form.Item
	name="loaiPhong"
	label="Loại phòng"
	rules={[{ required: true, message: 'Vui lòng chọn loại phòng' }]}
>
	<Select>
		{Object.entries(LOAI_PHONG_CONFIG).map(([key, value]) => (
			<Option key={key} value={key}>
				{value.label}
			</Option>
		))}
	</Select>
</Form.Item>

			<Form.Item name="nguoiPhuTrach" label="Người phụ trách">
				<Select>
					{DANH_SACH_NGUOI_PHU_TRACH.map((item) => (
						<Option key={item} value={item}>
							{item}
						</Option>
					))}
				</Select>
			</Form.Item>
		</Form>
	</Modal>
);
};

export default FormPhongHoc;