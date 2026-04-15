declare namespace PhongHoc {
	export type TLoaiPhong = 'LY_THUYET' | 'THUC_HANH' | 'HOI_TRUONG';

	export interface IRecord {
		id: string;
		maPhong: string;
		tenPhong: string;
		soChoNgoi: number;
		loaiPhong: TLoaiPhong;
		nguoiPhuTrach: string;
		createdAt: string;
		updatedAt: string;
	}

	export interface IFilter {
		search: string;
		loaiPhong: TLoaiPhong | '';
		nguoiPhuTrach: string;
		sortChoNgoi: 'asc' | 'desc' | '';
	}
}