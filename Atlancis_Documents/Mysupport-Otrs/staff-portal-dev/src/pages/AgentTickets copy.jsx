import { memo, useState } from 'react';
import { Table, Tag, Spin, Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

const { Search } = Input;

const columns = (handleTicketClick, loadingTicket) => [
  {
    title: '',
    dataIndex: 'checkbox',
    key: 'checkbox',
    width: 50,
    render: () => <input type="radio" style={{ cursor: 'pointer' }} />,
  },
  {
    title: 'Ticket',
    dataIndex: 'ticket',
    key: 'ticket',
    render: (text) => (
      <a 
        style={{ 
          color: '#FBAB04', 
          fontWeight: 500,
          cursor: loadingTicket === text ? 'wait' : 'pointer',
          opacity: loadingTicket === text ? 0.6 : 1
        }}
        onClick={(e) => {
          e.preventDefault();
          handleTicketClick(text);
        }}
      >
        {loadingTicket === text ? (
          <>
            <Spin size="small" style={{ marginRight: 8 }} />
            {text}
          </>
        ) : (
          text
        )}
      </a>
    ),
  },
  {
    title: 'Title',
    dataIndex: 'title',
    key: 'title',
    width: '20%',
  },
  {
    title: 'Type',
    dataIndex: 'type',
    key: 'type',
  },
  {
    title: 'Queue',
    dataIndex: 'queue',
    key: 'queue',
  },
  {
    title: 'State',
    dataIndex: 'state',
    key: 'state',
    render: (state) => <span>{state}</span>,
  },
  {
    title: 'Priority',
    dataIndex: 'priority',
    key: 'priority',
    render: (priority) => {
      const colorMap = {
        'High': 'red',
        'Medium': 'orange',
        'Low': 'green',
        'Urgent': 'volcano',
        'Normal': 'blue',
      };
      return <Tag color={colorMap[priority]}>{priority}</Tag>;
    },
  },
  {
    title: 'Customer',
    dataIndex: 'customer',
    key: 'customer',
  },
  {
    title: 'Owner',
    dataIndex: 'owner',
    key: 'owner',
  },
];

const data = [
  {
    key: '1',
    ticket: '2024111300001',
    title: 'Email delivery failure - urgent',
    type: 'Incident',
    queue: 'IT Support',
    state: 'Open',
    priority: 'High',
    customer: 'John Smith',
    owner: 'Agent Mike',
  },
  {
    key: '2',
    ticket: '2024111300002',
    title: 'Password reset request',
    type: 'Service Request',
    queue: 'Support',
    state: 'In Progress',
    priority: 'Medium',
    customer: 'Sarah Johnson',
    owner: 'Agent Lisa',
  },
  {
    key: '3',
    ticket: '2024111300003',
    title: 'Network connectivity issue',
    type: 'Incident',
    queue: 'Network',
    state: 'New',
    priority: 'Urgent',
    customer: 'Michael Brown',
    owner: 'Unassigned',
  },
  {
    key: '4',
    ticket: '2024111300004',
    title: 'Software installation help needed',
    type: 'Service Request',
    queue: 'IT Support',
    state: 'Open',
    priority: 'Low',
    customer: 'Emily Davis',
    owner: 'Agent Tom',
  },
  {
    key: '5',
    ticket: '2024111300005',
    title: 'Account access locked',
    type: 'Incident',
    queue: 'Security',
    state: 'Pending',
    priority: 'High',
    customer: 'David Wilson',
    owner: 'Agent Sarah',
  },
  {
    key: '6',
    ticket: '2024111300006',
    title: 'Printer not responding',
    type: 'Incident',
    queue: 'IT Support',
    state: 'Open',
    priority: 'Medium',
    customer: 'Jessica Martinez',
    owner: 'Agent Mike',
  },
  {
    key: '7',
    ticket: '2024111300007',
    title: 'VPN connection problem',
    type: 'Incident',
    queue: 'Network',
    state: 'In Progress',
    priority: 'High',
    customer: 'Robert Taylor',
    owner: 'Agent John',
  },
  {
    key: '8',
    ticket: '2024111300008',
    title: 'Request for new equipment',
    type: 'Service Request',
    queue: 'Procurement',
    state: 'New',
    priority: 'Normal',
    customer: 'Amanda White',
    owner: 'Unassigned',
  },
  {
    key: '9',
    ticket: '2024111300009',
    title: 'Application error on login',
    type: 'Incident',
    queue: 'IT Support',
    state: 'Open',
    priority: 'Urgent',
    customer: 'Christopher Lee',
    owner: 'Agent Lisa',
  },
  {
    key: '10',
    ticket: '2024111300010',
    title: 'Database query timeout',
    type: 'Incident',
    queue: 'Database',
    state: 'Pending',
    priority: 'High',
    customer: 'Michelle Garcia',
    owner: 'Agent Tom',
  },
  {
    key: '11',
    ticket: '2024111300011',
    title: 'Mobile device sync issue',
    type: 'Incident',
    queue: 'IT Support',
    state: 'Closed',
    priority: 'Low',
    customer: 'James Anderson',
    owner: 'Agent Sarah',
  },
  {
    key: '12',
    ticket: '2024111300012',
    title: 'Firewall configuration request',
    type: 'Service Request',
    queue: 'Security',
    state: 'Open',
    priority: 'Medium',
    customer: 'Patricia Thomas',
    owner: 'Agent Mike',
  },
  {
    key: '13',
    ticket: '2024111300013',
    title: 'Slow system performance',
    type: 'Incident',
    queue: 'IT Support',
    state: 'In Progress',
    priority: 'Medium',
    customer: 'Daniel Jackson',
    owner: 'Agent John',
  },
  {
    key: '14',
    ticket: '2024111300014',
    title: 'Email quota exceeded',
    type: 'Incident',
    queue: 'IT Support',
    state: 'New',
    priority: 'Normal',
    customer: 'Lisa Martin',
    owner: 'Unassigned',
  },
  {
    key: '15',
    ticket: '2024111300015',
    title: 'Server backup failed',
    type: 'Incident',
    queue: 'Infrastructure',
    state: 'Open',
    priority: 'Urgent',
    customer: 'System Admin',
    owner: 'Agent Tom',
  },
  {
    key: '16',
    ticket: '2024111300016',
    title: 'Software license renewal',
    type: 'Service Request',
    queue: 'Procurement',
    state: 'Pending',
    priority: 'Low',
    customer: 'Karen Thompson',
    owner: 'Agent Lisa',
  },
  {
    key: '17',
    ticket: '2024111300017',
    title: 'Shared drive access issue',
    type: 'Incident',
    queue: 'IT Support',
    state: 'Open',
    priority: 'Medium',
    customer: 'Mark Harris',
    owner: 'Agent Sarah',
  },
  {
    key: '18',
    ticket: '2024111300018',
    title: 'Video conferencing not working',
    type: 'Incident',
    queue: 'IT Support',
    state: 'In Progress',
    priority: 'High',
    customer: 'Nancy Clark',
    owner: 'Agent Mike',
  },
  {
    key: '19',
    ticket: '2024111300019',
    title: 'Website loading very slow',
    type: 'Incident',
    queue: 'Web Services',
    state: 'New',
    priority: 'High',
    customer: 'Paul Lewis',
    owner: 'Unassigned',
  },
  {
    key: '20',
    ticket: '2024111300020',
    title: 'User training request',
    type: 'Service Request',
    queue: 'Training',
    state: 'Open',
    priority: 'Normal',
    customer: 'Sandra Walker',
    owner: 'Agent John',
  },
  {
    key: '21',
    ticket: '2024111300021',
    title: 'System update causing crashes',
    type: 'Incident',
    queue: 'IT Support',
    state: 'Pending',
    priority: 'Urgent',
    customer: 'Kevin Hall',
    owner: 'Agent Tom',
  },
  {
    key: '22',
    ticket: '2024111300022',
    title: 'New user account setup',
    type: 'Service Request',
    queue: 'Support',
    state: 'Closed',
    priority: 'Normal',
    customer: 'Betty Young',
    owner: 'Agent Lisa',
  },
  {
    key: '23',
    ticket: '2024111300023',
    title: 'Antivirus software not updating',
    type: 'Incident',
    queue: 'Security',
    state: 'Open',
    priority: 'Medium',
    customer: 'George Allen',
    owner: 'Agent Sarah',
  },
  {
    key: '24',
    ticket: '2024111300024',
    title: 'Report generation error',
    type: 'Incident',
    queue: 'IT Support',
    state: 'In Progress',
    priority: 'Medium',
    customer: 'Helen King',
    owner: 'Agent Mike',
  },
  {
    key: '25',
    ticket: '2024111300025',
    title: 'Access to new application needed',
    type: 'Service Request',
    queue: 'Support',
    state: 'New',
    priority: 'Low',
    customer: 'Steven Wright',
    owner: 'Unassigned',
  },
];

const AgentTickets = () => {
  const [loadingTicket, setLoadingTicket] = useState(null);
  const [filteredData, setFilteredData] = useState(data);

  const handleTicketClick = async (ticketNumber) => {
    setLoadingTicket(ticketNumber);
    
    // Simulate loading time (replace this with your actual navigation logic)
    setTimeout(() => {
      // Here you would typically navigate to the ticket page
      // For example: navigate(`/ticket/${ticketNumber}`);
      console.log(`Navigating to ticket: ${ticketNumber}`);
      setLoadingTicket(null);
    }, 1500); // 1.5 second loading simulation
  };

  const handleSearch = (value) => {
    if (!value) {
      setFilteredData(data);
      return;
    }

    const searchValue = value.toLowerCase();
    const filtered = data.filter((item) => 
      item.ticket.toLowerCase().includes(searchValue) ||
      item.title.toLowerCase().includes(searchValue) ||
      item.queue.toLowerCase().includes(searchValue) ||
      item.customer.toLowerCase().includes(searchValue) ||
      item.owner.toLowerCase().includes(searchValue)
    );
    
    setFilteredData(filtered);
  };

  return (
    <div style={{ 
      padding: '40px', 
      minHeight: '100vh',
      overflowY: 'auto'
    }}>
      <h1 style={{ 
        fontSize: '28px', 
        fontWeight: 600,
        color: '#2d3748',
        marginBottom: '30px'
      }}>
        Dashboard
      </h1>
      
      <div style={{ 
        backgroundColor: '#fff',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2 style={{ 
            fontSize: '18px', 
            fontWeight: 600,
            color: 'red',
            margin: 0
          }}>
            New Tickets
          </h2>
          <Search
            placeholder="Search by ticket, title, queue, customer, or owner"
            allowClear
            onSearch={handleSearch}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ 
              width: 400,
            }}
            size="middle"
          />
        </div>
        
        <Table 
          columns={columns(handleTicketClick, loadingTicket)} 
          dataSource={filteredData}
          pagination={{
            pageSize: 10,
            position: ['bottomRight'],
            showSizeChanger: false,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          }}
          bordered={false}
          rowClassName={(record, index) => 
            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
          }
          scroll={{ x: 'max-content' }}
        />
      </div>
      
      <style>{`
        .table-row-light {
          background-color: #fff;
        }
        .table-row-dark {
          background-color: #f7f8fa;
        }
      `}</style>
    </div>
  );
};

export default memo(AgentTickets);