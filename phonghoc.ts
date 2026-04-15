import { useState } from 'react';
import { message } from 'antd';

const MOCK_DATA: PhongHoc.IRecord[] = [
	{
		id: 'ph001',
		maPhong: 'A101',
		tenPhong: 'Phòng học A101',
		soChoNgoi: 45,
		loaiPhong: 'LY_THUYET',
		nguoiPhuTrach: 'Nguyễn Văn An',
		createdAt: '2024-01-10T08:00:00.000Z',
		updatedAt: '2024-01-10T08:00:00.000Z',
	},
	{
		id: 'ph002',
		maPhong: 'A102',
		tenPhong: 'Phòng học A102',
		soChoNgoi: 50,
		loaiPhong: 'LY_THUYET',
		nguoiPhuTrach: 'Trần Thị Bình',
		createdAt: '2024-01-10T08:30:00.000Z',
		updatedAt: '2024-01-10T08:30:00.000Z',
	},
	{
		id: 'ph003',
		maPhong: 'B201',
		tenPhong: 'Phòng máy tính B201',
		soChoNgoi: 30,
		loaiPhong: 'THUC_HANH',
		nguoiPhuTrach: 'Lê Minh Cường',
		createdAt: '2024-01-11T09:00:00.000Z',
		updatedAt: '2024-01-11T09:00:00.000Z',
	},
];

export const LOAI_PHONG_CONFIG = {
	LY_THUYET: { label: 'Lý thuyết', color: 'blue' },
	THUC_HANH: { label: 'Thực hành', color: 'green' },
	HOI_TRUONG: { label: 'Hội trường', color: 'gold' },
};

export const DANH_SACH_NGUOI_PHU_TRACH = [
	'Nguyễn Văn An',
	'Trần Thị Bình',
	'Lê Minh Cường',
	'Phạm Thị Dung',
];

export const GIOI_HAN_XOA_CHO_NGOI = 30;

export default () => {
const [data, setData] = useState<PhongHoc.IRecord[]>(
	[...MOCK_DATA].sort((a, b) => b.soChoNgoi - a.soChoNgoi),
);
	const [visibleForm, setVisibleForm] = useState(false);
	const [record, setRecord] = useState<PhongHoc.IRecord | null>(null);
	const [isEdit, setIsEdit] = useState(false);

	const openForm = (rec?: PhongHoc.IRecord) => {
		setVisibleForm(true);
		if (rec) {
			setRecord(rec);
			setIsEdit(true);
		} else {
			setRecord(null);
			setIsEdit(false);
		}
	};

	const closeForm = () => setVisibleForm(false);

	const themPhong = (values: any) => {
	const newData = [
		...data,
		{
			...values,
			id: Date.now().toString(),
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
	];

	setData(newData.sort((a, b) => b.soChoNgoi - a.soChoNgoi));
};

	const capNhatPhong = (values: any) => {
	const newData = data.map((item) =>
		item.id === record?.id
			? { ...item, ...values, updatedAt: new Date().toISOString() }
			: item,
	);

	setData(newData.sort((a, b) => b.soChoNgoi - a.soChoNgoi));
};


const xoaPhong = (id: string) => {
	const room = data.find((item) => item.id === id);

	if (!room) return;

	if (room.soChoNgoi >= 30) {
		message.error('Chỉ được xóa phòng dưới 30 chỗ!');
		return;
	}

	setData(data.filter((item) => item.id !== id));
	message.success('Xóa phòng thành công!');
};

	return {
		data,
		visibleForm,
		record,
		isEdit,
		openForm,
		closeForm,
		themPhong,
		capNhatPhong,
		xoaPhong,
	};
};