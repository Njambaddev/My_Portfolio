import { useState, useCallback, useMemo } from "react";
import { ProLayout, PageContainer } from "@ant-design/pro-components";
import { Input, Avatar, Dropdown, Menu } from "antd";
import { UserOutlined, LogoutOutlined } from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/logo.svg";
import hexagonalBg from "../assets/Hexagonal Background.jpg";
import searchIcon from "../assets/search.svg";
import billingIcon from "../assets/Billing.svg";
import networksIcon from "../assets/Networks.svg";
import keycloak from "../keycloak";

// Constants
const MENU_CONFIG = [
  {
    path: "/rating",
    name: "Rating",
    icon: networksIcon,
    iconAlt: "Rating",
    routes: [
      { path: "/rating/openstack-plans", name: "OpenStack Plans" },
      { path: "/rating/pricing-rules", name: "Pricing Rules" },
    ],
  },
  {
    path: "/billing",
    name: "Billing",
    icon: billingIcon,
    iconAlt: "Billing",
    routes: [
      { path: "/billing/payment-gateway", name: "Payment Gateway" },
      { path: "/billing/history", name: "Billing History" },
      { path: "/billing/journals", name: "Journals" },
    ],
  },
  
  // {
  //   path: "/tickets",
  //   name: "Support",
  //   icon: billingIcon,
  //   iconAlt: "Support",
  //   routes: [
  //     { path: "/tickets/mytickets", name: "MyTickets" },
  //     { path: "/tickets/supervisor", name: "Supervisor" },
  //   ],
  // },


  {
  path: "/mysupport",
  name: "Support",
  icon: billingIcon,
  iconAlt: "Support",
  routes: [
    { path: "/mysupport/agenttickets", name: "Agent Tickets" },
    { path: "/mysupport/supervisor", name: "Supervisor Tickets" },
  ],
}
];

const MENU_PROPS = {
  className: "sidebar-menu",
  defaultOpenAll: false,
  mode: "inline",
};

const PAGE_CONTAINER_HEADER = {
  title: false,
  breadcrumb: {},
};

// Components
const HeaderSearch = () => (
  <Input
    placeholder="Search"
    prefix={<img src={searchIcon} alt="search" className="w-5 h-5 opacity-50" />}
    className="custom-search-input"
  />
);

const UserAvatar = ({ onLogout }) => {
  const avatarMenuItems = useMemo(
    () => [
      {
        key: "logout",
        label: "Logout",
        icon: <LogoutOutlined />,
        onClick: onLogout,
      },
    ],
    [onLogout]
  );

  return (
    <Dropdown overlay={<Menu items={avatarMenuItems} />} placement="bottomRight">
      <Avatar size="large" className="cursor-pointer" icon={<UserOutlined />} />
    </Dropdown>
  );
};

const HeaderContent = ({ onLogout }) => (
  <div className="flex w-full items-center justify-between">
    <div className="flex-1" />
    <div className="w-1/2 flex items-center justify-center">
      <HeaderSearch />
    </div>
    <div className="flex-1 flex items-center justify-end">
      <UserAvatar onLogout={onLogout} />
    </div>
  </div>
);

export default function MainLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  // Handlers
  const handleLogout = useCallback(() => {
    keycloak.logout({ redirectUri: `${window.location.origin}/` });
  }, []);

  const handleMenuItemClick = useCallback(
    (item, dom) => (
      <div onClick={() => item.path && navigate(item.path)} className="cursor-pointer">
        {dom}
      </div>
    ),
    [navigate]
  );

  // Menu items with icons
  const menuItems = useMemo(
    () =>
      MENU_CONFIG.map((item) => ({
        ...item,
        icon: <img src={item.icon} alt={item.iconAlt} className="w-5 h-5" />,
      })),
    []
  );

  // Background style
  const pageContainerStyle = useMemo(
    () => ({
      backgroundImage: `linear-gradient(rgba(240, 240, 240, 0.7), rgba(240, 240, 240, 0.85)), url(${hexagonalBg})`,
    }),
    []
  );

  return (
    <ProLayout
      title={false}
      layout="mix"
      navTheme="light"
      logo={<img src={logo} alt="logo" className="h-48 w-auto" />}
      fixSiderbar
      fixedHeader
      collapsed={collapsed}
      onCollapse={setCollapsed}
      location={{ pathname: location.pathname }}
      route={{ path: "/", routes: menuItems }}
      siderMenuType="sub"
      menuProps={MENU_PROPS}
      menuItemRender={handleMenuItemClick}
      headerContentRender={() => <HeaderContent onLogout={handleLogout} />}
    >
      <PageContainer
        ghost
        header={PAGE_CONTAINER_HEADER}
        className="p-0 m-0 h-screen overflow-hidden bg-cover bg-center bg-fixed"
        style={pageContainerStyle}
      >
        {children}
      </PageContainer>
    </ProLayout>
  );
}
