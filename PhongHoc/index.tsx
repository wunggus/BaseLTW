import React from 'react';
import { Table, Button } from 'antd';
import { useModel } from 'umi';
import { Modal } from 'antd';
import FormPhongHoc from './components/Form';
import { LOAI_PHONG_CONFIG } from '@/models/phonghoc';
export default () => {
	const { data, openForm, xoaPhong } = useModel('phonghoc');

	const columns = [
	{ title: 'Mã phòng', dataIndex: 'maPhong' },
	{ title: 'Tên phòng', dataIndex: 'tenPhong' },
	{ title: 'Số chỗ', dataIndex: 'soChoNgoi' },

    {
	title: 'Loại phòng',
	dataIndex: 'loaiPhong',
	render: (value: PhongHoc.TLoaiPhong) =>
		LOAI_PHONG_CONFIG[value]?.label,
},
	{
		title: 'Người phụ trách',
		dataIndex: 'nguoiPhuTrach',
	},

	{
		title: 'Hành động',
render: (_: any, record: any) => (			<>
				<Button onClick={() => openForm(record)}>Sửa</Button>
				<Button
	danger
	onClick={() => {
		Modal.confirm({
			title: 'Xác nhận xóa',
			content: 'Bạn có chắc muốn xóa phòng này?',
			onOk: () => xoaPhong(record.id),
		});
	}}
>
	Xóa
</Button>
			</>
		),
	},
];

	return (
		<>
			<Button type="primary" onClick={() => openForm()}>
				Add
			</Button>
			<Table rowKey="id" columns={columns} dataSource={data} />
			<FormPhongHoc />
		</>
	);
};