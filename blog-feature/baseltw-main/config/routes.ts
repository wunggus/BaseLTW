export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
		path: '/todo-list',
		name: 'TodoList',
		icon: 'OrderedListOutlined',
		component: './TodoList',
	},

	// DANH MUC HE THONG
	// {
	// 	name: 'DanhMuc',
	// 	path: '/danh-muc',
	// 	icon: 'copy',
	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },

	// BLOG CA NHAN
	{
		path: '/blog',
		name: 'Blog',
		icon: 'ReadOutlined',
		component: './Blog',
		routes: [
			{
				path: '/blog',
				exact: true,
				component: './Blog/TrangChu',
			},
			{
				path: '/blog/bai-viet/:slug',
				component: './Blog/ChiTiet',
				hideInMenu: true,
			},
			{
				path: '/blog/gioi-thieu',
				component: './Blog/GioiThieu',
			},
			{
				path: '/blog/quan-ly-bai',
				component: './Blog/QuanLyBai',
			},
			{
				path: '/blog/quan-ly-the',
				component: './Blog/QuanLyThe',
			},
		],
	},

	// QUAN LY PHONG HOC
	{
		path: '/phong-hoc',
		name: 'QuanLyPhongHoc',
		icon: 'BankOutlined',
		component: './PhongHoc',
	},

	// TRAVEL PLANNER
	{
		path: '/travel',
		name: 'TravelPlanner',
		icon: 'CompassOutlined',
		component: './TravelPlanner',
		routes: [
			{
				path: '/travel/kham-pha',
				name: 'KhamPha',
				component: './TravelPlanner/KhamPha',
			},
			{
				path: '/travel/lich-trinh',
				name: 'LichTrinh',
				component: './TravelPlanner/LichTrinh',
			},
			{
				path: '/travel/ngan-sach',
				name: 'NganSach',
				component: './TravelPlanner/NganSach',
			},
			{
				path: '/travel/admin',
				name: 'Admin',
				component: './TravelPlanner/Admin',
			},
			{
				path: '/travel',
				redirect: '/travel/kham-pha',
			},
		],
	},

	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];
