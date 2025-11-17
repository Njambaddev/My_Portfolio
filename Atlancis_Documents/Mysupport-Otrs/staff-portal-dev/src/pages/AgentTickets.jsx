import { memo, useState, useEffect } from 'react';
import { Table, Tag, Spin, Input, message } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import TicketDetail from '../pages/TicketDetail';
import { searchTickets, getTicket, formatTicketData } from '../SupportService';


const { Search } = Input;

const agentColumns = (handleTicketClick, loadingTicket) => [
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
    width: 160,
    render: (text) => (
      <a 
        style={{ 
          color: '#FBAB04', 
          fontWeight: 500,
          cursor: loadingTicket === text ? 'wait' : 'pointer',
          opacity: loadingTicket === text ? 0.6 : 1,
          textDecoration: 'none'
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
    width: 300,
    render: (text) => (
      <span style={{ color: '#333', fontSize: '14px' }}>{text}</span>
    ),
  },
  {
    title: 'Type',
    dataIndex: 'type',
    key: 'type',
    width: 160,
    render: (text) => (
      <span style={{ color: '#666', fontSize: '14px' }}>{text}</span>
    ),
  },
  {
    title: 'Queue',
    dataIndex: 'queue',
    key: 'queue',
    width: 140,
    render: (text) => (
      <span style={{ color: '#666', fontSize: '14px' }}>{text}</span>
    ),
  },
  {
    title: 'State',
    dataIndex: 'state',
    key: 'state',
    width: 120,
    render: (text) => (
      <span style={{ color: '#666', fontSize: '14px' }}>{text}</span>
    ),
  },
  {
    title: 'Priority',
    dataIndex: 'priority',
    key: 'priority',
    width: 100,
    render: (priority) => {
      const colorMap = {
        '1 very low': '#4caf50',
        '2 low': '#4caf50',
        '3 normal': '#3742fa',
        '4 high': '#ff4757',
        '5 very high': '#ff3838',
      };
      return (
        <Tag 
          color={colorMap[priority?.toLowerCase()] || '#3742fa'} 
          style={{
            borderRadius: '4px',
            fontSize: '12px',
            padding: '2px 8px',
            border: 'none'
          }}
        >
          {priority}
        </Tag>
      );
    },
  },
  {
    title: 'Customer',
    dataIndex: 'customer',
    key: 'customer',
    width: 160,
    render: (text) => (
      <span style={{ color: '#666', fontSize: '14px' }}>{text}</span>
    ),
  },
  {
    title: 'Owner',
    dataIndex: 'assignedAgent',
    key: 'assignedAgent',
    width: 150,
    render: (text) => (
      <span style={{ 
        color: text === 'Unassigned' ? '#666' : '#5754a3', 
        fontSize: '14px' 
      }}>
        {text}
      </span>
    ),
  },
];

const AgentTickets = () => {
  const [loadingTicket, setLoadingTicket] = useState(null);
  const [filteredData, setFilteredData] = useState([]);
  const [allTickets, setAllTickets] = useState([]);
  const [showTicketDetail, setShowTicketDetail] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  // Fetch tickets on component mount
  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setPageLoading(true);
      
      console.log('Fetching tickets...');
      
      // Step 1: Search for all ticket IDs
      const searchResult = await searchTickets();
      
      console.log('Search Result:', searchResult);
      
      if (searchResult.TicketID && searchResult.TicketID.length > 0) {
        // Step 2: Get details for all tickets
        const ticketDetails = await getTicket(searchResult.TicketID);
        
        console.log('Ticket Details:', ticketDetails);
        
        // Step 3: Format data for the table
        const formattedTickets = ticketDetails.Ticket.map(ticket => formatTicketData(ticket));
        
        console.log('Formatted Tickets:', formattedTickets);
        
        setAllTickets(formattedTickets);
        setFilteredData(formattedTickets);
        
        message.success(`Loaded ${formattedTickets.length} tickets successfully`);
      } else {
        setAllTickets([]);
        setFilteredData([]);
        message.info('No tickets found');
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      message.error('Failed to load tickets. Please check console for details.');
    } finally {
      setPageLoading(false);
    }
  };

  const handleTicketClick = async (ticketNumber) => {
    setLoadingTicket(ticketNumber);
    
    try {
      const ticket = allTickets.find(t => t.ticket === ticketNumber);
      
      if (ticket) {
        console.log('Loading ticket details for:', ticket.ticketID);
        
        // Fetch full ticket details
        const ticketDetails = await getTicket(ticket.ticketID);
        
        console.log('Full Ticket Details:', ticketDetails);
        
        setSelectedTicket(ticketDetails.Ticket[0]);
        setShowTicketDetail(true);
      }
    } catch (error) {
      console.error('Error loading ticket details:', error);
      message.error('Failed to load ticket details.');
    } finally {
      setLoadingTicket(null);
    }
  };

  const handleCloseTicketDetail = () => {
    setShowTicketDetail(false);
    setSelectedTicket(null);
    // Refresh ticket list
    fetchTickets();
  };

  const handleSearch = (value) => {
    if (!value) {
      setFilteredData(allTickets);
      return;
    }

    const searchValue = value.toLowerCase();
    const filtered = allTickets.filter((item) => 
      item.ticket.toLowerCase().includes(searchValue) ||
      item.title.toLowerCase().includes(searchValue) ||
      item.queue.toLowerCase().includes(searchValue) ||
      item.customer.toLowerCase().includes(searchValue) ||
      item.assignedAgent.toLowerCase().includes(searchValue)
    );
    
    setFilteredData(filtered);
  };

  // Show loading spinner on initial page load
  if (pageLoading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        position: 'relative'
      }}>
        <div style={{ textAlign: 'center' }}>
          <Spin size="small" />
          <p style={{ 
            marginTop: '12px', 
            fontSize: '14px', 
            color: '#666',
            fontWeight: 500
          }}>
            Loading Agent Dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Conditionally render either the dashboard or ticket detail
  if (showTicketDetail && selectedTicket) {
    return (
      <TicketDetail
        ticketData={selectedTicket}
        onClose={handleCloseTicketDetail}
      />
    );
  }

  return (
    <div style={{ 
      height: '100vh',
      backgroundColor: '#f5f5f5',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative'
    }}>
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px 40px',
      }}>
        <h1 style={{ 
          fontSize: '32px', 
          fontWeight: 600,
          color: '#2d3748',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          Agent Dashboard
        </h1>
        
        <div style={{ 
          backgroundColor: '#fff',
          borderRadius: '8px',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '20px',
          width: '100%',
          minHeight: '600px'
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
              color: '#333',
              margin: 0
            }}>
              New Tickets
            </h2>
            
            <Search
              placeholder="Search by ticket, title, queue, customer, or owner"
              allowClear
              onSearch={handleSearch}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ width: 400 }}
              size="middle"
            />
          </div>
          
          <Table 
            columns={agentColumns(handleTicketClick, loadingTicket)} 
            dataSource={filteredData}
            pagination={{
              pageSize: 10,
              position: ['bottomRight'],
              showSizeChanger: false,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
              simple: false,
            }}
            bordered={false}
            size="large"
            rowClassName={(record, index) => 
              index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
            }
            scroll={{ x: 1400, y: 400 }}
            style={{ width: '100%' }}
          />
        </div>
      </div>
      
      <style>{`
        .table-row-light {
          background-color: #fff;
        }
        .table-row-dark {
          background-color: #f7f8fa;
        }
        .ant-table-thead > tr > th {
          background-color: #fafafa;
          font-weight: 600;
          color: #333;
          border-bottom: 1px solid #e8e8e8;
          padding: 20px 16px;
          font-size: 14px;
        }
        .ant-table-tbody > tr > td {
          padding: 16px;
          border-bottom: 1px solid #f0f0f0;
          font-size: 14px;
        }
        .ant-table-tbody > tr:hover > td {
          background-color: #fafafa !important;
        }
        .ant-table {
          width: 100% !important;
        }
        .ant-table-container {
          width: 100% !important;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </div>
  );
};

export default memo(AgentTickets);