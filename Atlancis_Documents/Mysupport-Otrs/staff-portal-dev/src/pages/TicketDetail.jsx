import { memo, useState, useEffect, useCallback } from 'react';
import { Button, Tag, Input, Upload, message, Modal, Select, Dropdown, Menu, Spin, Alert } from 'antd';
import { 
  ArrowLeftOutlined, 
  UploadOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined, 
  DownOutlined, 
  SearchOutlined,
  LoadingOutlined,
  PaperClipOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  DownloadOutlined,
  FileOutlined
} from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { 
  closeTicket, 
  addArticleToTicket, 
  getTicketHistory, 
  getTicketArticles
} from '../SupportService';

const { TextArea } = Input;
const { Search } = Input;
const { Option } = Select;

const TicketDetail = ({ ticketData, onClose }) => {
  const [replyText, setReplyText] = useState('');
  const [fileList, setFileList] = useState([]);
  const [closeModalVisible, setCloseModalVisible] = useState(false);
  const [closeType, setCloseType] = useState('');
  const [closeNote, setCloseNote] = useState('');
  const [closeReason, setCloseReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [conversations, setConversations] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [articlesLoaded, setArticlesLoaded] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  if (!ticketData) return null;

  const ticketID = ticketData.TicketID || ticketData.ticketID;

  // Load articles immediately on mount
  useEffect(() => {
    if (ticketID) {
      loadArticles();
    }
  }, [ticketID]);

  // Load history after articles
  useEffect(() => {
    if (articlesLoaded && !historyLoaded) {
      const timer = setTimeout(() => {
        loadHistory();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [articlesLoaded, historyLoaded]);

  const loadArticles = useCallback(async () => {
    try {
      setLoadingArticles(true);
      setLoadError(null);
      console.log('🔄 Fetching articles for TicketID:', ticketID);
      
      const articlesResponse = await getTicketArticles(ticketID);
      console.log('📦 Raw Articles Response:', articlesResponse);
      
      const formattedConversations = processArticles(articlesResponse);
      
      // DEBUG: Log conversations with attachments
      const withAttachments = formattedConversations.filter(c => c.hasAttachments);
      console.log('🔍 Conversations with attachments:', withAttachments.length);
      withAttachments.forEach(conv => {
        console.log(`   - ${conv.subject}: ${conv.attachments.length} attachment(s)`);
      });
      
      if (formattedConversations.length > 0) {
        setConversations(formattedConversations);
        setArticlesLoaded(true);
      } else {
        setConversations([createDefaultConversation()]);
      }
    } catch (error) {
      console.error('❌ Error fetching articles:', error);
      setLoadError('Failed to load conversation. Click retry to try again.');
      setConversations([createDefaultConversation()]);
    } finally {
      setLoadingArticles(false);
    }
  }, [ticketID]);

  const loadHistory = useCallback(async () => {
    try {
      setLoadingHistory(true);
      console.log('🔄 Fetching history for TicketID:', ticketID);
      
      const historyResponse = await getTicketHistory(ticketID);
      console.log('📦 History Response:', historyResponse);
      
      const historyEvents = processHistory(historyResponse);
      
      if (historyEvents.length > 0) {
        setConversations(prev => {
          const merged = [...prev, ...historyEvents];
          merged.sort((a, b) => {
            const timeA = new Date(a.time).getTime();
            const timeB = new Date(b.time).getTime();
            return timeA - timeB;
          });
          return merged.map((conv, index) => ({ ...conv, id: index + 1 }));
        });
      }
      
      setHistoryLoaded(true);
    } catch (error) {
      console.warn('⚠️ Error fetching history:', error);
      setHistoryLoaded(true);
    } finally {
      setLoadingHistory(false);
    }
  }, [ticketID]);

  const processArticles = (articlesResponse) => {
    const formattedConversations = [];
    
    if (articlesResponse && articlesResponse.Ticket) {
      const tickets = Array.isArray(articlesResponse.Ticket) 
        ? articlesResponse.Ticket 
        : [articlesResponse.Ticket];
      
      tickets.forEach(ticket => {
        if (ticket.Article) {
          const articles = Array.isArray(ticket.Article) 
            ? ticket.Article 
            : [ticket.Article];
          
          console.log(`📊 Processing ${articles.length} articles...`);
          
          articles.forEach((article, index) => {
            console.log(`\n📄 Article ${index + 1}:`, {
              Subject: article.Subject,
              ArticleType: article.ArticleType,
              SenderType: article.SenderType,
              HasAttachment: !!article.Attachment,
              AttachmentCount: article.Attachment ? (Array.isArray(article.Attachment) ? article.Attachment.length : 1) : 0
            });

            // ============================================
            // FILTER: Skip system-generated update messages
            // ============================================
            const subject = (article.Subject || '').toLowerCase();
            const body = (article.Body || '').toLowerCase();
            
            const systemUpdateKeywords = [
              '[newticket]',
              '[genericinterface',
              '[ownerupdate]',
              '[stateupdate]',
              '[priorityupdate]',
              '[queueupdate]',
              '[serviceupdate]',
              '[slupdate]',
              '%%genericinterface',
              '%%owner',
              '%%state',
              '%%priority',
              '%%queue',
              '%%service',
              '%%toney',
              '%%webala',
              'genericinterface create',
              'webservice',
            ];
            
            const isSystemUpdate = systemUpdateKeywords.some(keyword => 
              subject.includes(keyword) || body.includes(keyword)
            );
            
            if (isSystemUpdate) {
              console.log(`❌ Skipped article ${index + 1}: System update - "${article.Subject}"`);
              return;
            }
            
            // ============================================
            // FILTER: Only show specific article types
            // ============================================
            const articleType = article.ArticleType?.toLowerCase() || '';
            const senderType = article.SenderType?.toLowerCase() || '';
            
            const allowedArticleTypes = [
              'email-external',
              'email-internal',
              'phone',
              'note-external',
              'note-internal',
              'webrequest',
            ];
            
            const isAllowedType = allowedArticleTypes.some(type => 
              articleType.includes(type)
            );
            
            if (!isAllowedType && !senderType.includes('customer') && !senderType.includes('agent')) {
              console.log(`❌ Skipped article ${index + 1}: Not allowed type - ${articleType}`);
              return;
            }
            
            // ============================================
            // DETERMINE CONVERSATION TYPE
            // ============================================
            let type = 'system';
            let avatar = 'S';
            
            if (senderType.includes('customer')) {
              type = 'customer';
              avatar = 'C';
            } else if (senderType.includes('agent')) {
              type = 'agent';
              avatar = 'A';
            } else if (senderType.includes('system')) {
              type = 'system';
              avatar = 'S';
            }
            
            // Check if it's an internal note
            if (articleType.includes('note') && articleType.includes('internal')) {
              type = 'note';
              avatar = 'N';
            } else if (articleType.includes('note')) {
              type = 'note';
              avatar = 'N';
            }
            
            // ============================================
            // PARSE BODY CONTENT
            // ============================================
            let bodyContent = article.Body || '';
            
            // Remove HTML tags for cleaner display
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = bodyContent;
            const textContent = tempDiv.textContent || tempDiv.innerText || bodyContent;
            
            // Skip if body is empty or just whitespace
            if (!textContent.trim()) {
              console.log(`⚠️ Skipped article ${index + 1}: Empty message`);
              return;
            }
            
            // ============================================
            // PROCESS ATTACHMENTS - ENHANCED
            // ============================================
            let attachments = [];
            
            if (article.Attachment) {
              console.log(`📎 Processing attachments for article ${index + 1}:`, article.Attachment);
              
              // Handle both single attachment and array of attachments
              const attachmentList = Array.isArray(article.Attachment) 
                ? article.Attachment 
                : [article.Attachment];
              
              console.log(`   Found ${attachmentList.length} attachment(s)`);
              
              attachments = attachmentList
                .filter(att => {
                  // Filter out invalid attachments
                  const isValid = att && att.Filename && att.Filename.trim() !== '';
                  if (!isValid) {
                    console.log('   ⚠️ Invalid attachment:', att);
                  }
                  return isValid;
                })
                .map((att, attIndex) => {
                  const attachment = {
                    id: att.ID || att.AttachmentID || `att-${index}-${attIndex}`,
                    filename: att.Filename,
                    filesize: att.Filesize || 'Unknown size',
                    filesizeRaw: att.FilesizeRaw,
                    contentType: att.ContentType || 'application/octet-stream',
                    content: att.Content, // Base64 content if available
                    contentAlternative: att.ContentAlternative,
                    disposition: att.Disposition,
                  };
                  
                  console.log(`   ✅ Processed attachment ${attIndex + 1}:`, {
                    filename: attachment.filename,
                    size: attachment.filesize,
                    type: attachment.contentType
                  });
                  
                  return attachment;
                });
              
              console.log(`   Total valid attachments: ${attachments.length}`);
            }
            
            // ============================================
            // CREATE CONVERSATION OBJECT
            // ============================================
            const conversation = {
              id: formattedConversations.length + 1,
              articleID: article.ArticleID,
              type: type,
              sender: article.From || article.CreateBy || 'System',
              avatar: avatar,
              time: article.Created || article.CreateTime || '',
              message: textContent.trim(),
              subject: article.Subject || '',
              senderType: article.SenderType || '',
              articleType: article.ArticleType || '',
              communicationChannel: article.CommunicationChannel || '',
              isVisibleForCustomer: article.IsVisibleForCustomer === '1',
              attachments: attachments,
              hasAttachments: attachments.length > 0,
              rawBody: article.Body,
              isSystemEvent: false,
            };
            
            formattedConversations.push(conversation);
            
            console.log(`✅ Added article ${index + 1}:`, {
              type: type,
              subject: article.Subject,
              hasAttachments: conversation.hasAttachments,
              attachmentCount: attachments.length
            });
          });
        }
      });
    }
    
    // Sort conversations by time (oldest first)
    formattedConversations.sort((a, b) => {
      const timeA = new Date(a.time).getTime();
      const timeB = new Date(b.time).getTime();
      return timeA - timeB;
    });
    
    console.log(`\n📊 Summary:`);
    console.log(`   Total conversations: ${formattedConversations.length}`);
    console.log(`   With attachments: ${formattedConversations.filter(c => c.hasAttachments).length}`);
    
    return formattedConversations;
  };

  const processHistory = (historyResponse) => {
    const historyEvents = [];
    
    if (historyResponse && historyResponse.TicketHistory) {
      const historyArray = historyResponse.TicketHistory;
      
      const importantHistoryTypes = [
        'StateUpdate',
        'PriorityUpdate',
        'OwnerUpdate',
        'QueueUpdate',
        'TicketCreate',
        'NewTicket',
      ];
      
      const processHistoryItem = (item) => {
        if (!item || typeof item !== 'object') return;
        
        if (item.HistoryType && importantHistoryTypes.includes(item.HistoryType)) {
          const itemName = (item.Name || '').toLowerCase();
          
          if (itemName.includes('genericinterface') || 
              itemName.includes('webservice') ||
              itemName.includes('%%')) {
            console.log('Skipping generic history event:', item.Name);
            return;
          }
          
          historyEvents.push({
            id: historyEvents.length + 1,
            type: 'system',
            sender: 'System',
            avatar: 'S',
            time: item.CreateTime || item.Created || '',
            message: item.Name || `${item.HistoryType} event`,
            historyType: item.HistoryType,
            isSystemEvent: true,
          });
        }
      };
      
      if (Array.isArray(historyArray)) {
        historyArray.forEach(historyGroup => {
          if (Array.isArray(historyGroup)) {
            historyGroup.forEach(processHistoryItem);
          } else if (typeof historyGroup === 'object') {
            Object.values(historyGroup).forEach(item => {
              if (typeof item === 'object' && !Array.isArray(item)) {
                processHistoryItem(item);
              } else if (Array.isArray(item)) {
                item.forEach(processHistoryItem);
              }
            });
          }
        });
      } else if (typeof historyArray === 'object') {
        Object.values(historyArray).forEach(item => {
          if (typeof item === 'object' && !Array.isArray(item)) {
            processHistoryItem(item);
          } else if (Array.isArray(item)) {
            item.forEach(processHistoryItem);
          }
        });
      }
    }
    
    console.log(`✅ Total filtered history events: ${historyEvents.length} events`);
    
    return historyEvents;
  };

  const createDefaultConversation = () => ({
    id: 1,
    type: 'system',
    sender: 'System',
    avatar: 'S',
    time: ticketData.Created || ticketData.created || new Date().toISOString(),
    message: `Ticket #${ticketData.TicketNumber || ticketData.ticket} "${ticketData.Title || ticketData.title}" created`,
    isSystemEvent: true,
  });

  const handleRetry = () => {
    setArticlesLoaded(false);
    setHistoryLoaded(false);
    loadArticles();
  };

  const handleAttachmentClick = (attachment, conv) => {
    console.log('Attachment clicked:', {
      filename: attachment.filename,
      contentType: attachment.contentType,
      articleID: conv.articleID
    });
    
    // TODO: Implement actual download/view logic
    message.info(`Downloading ${attachment.filename}...`);
    
    // If content is available, trigger download
    if (attachment.content) {
      try {
        // Decode base64 and create download link
        const byteCharacters = atob(attachment.content);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: attachment.contentType });
        
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        message.success(`Downloaded ${attachment.filename}`);
      } catch (error) {
        console.error('Error downloading attachment:', error);
        message.error('Failed to download attachment');
      }
    }
  };

  const statusColors = {
    'new': '#f44336',
    'open': '#1890ff',
    'pending reminder': '#faad14',
    'pending auto close+': '#fa8c16',
    'pending auto close-': '#fa8c16',
    'closed successful': '#52c41a',
    'closed unsuccessful': '#8c8c8c',
  };

  const priorityColors = {
    '1 very low': '#4caf50',
    '2 low': '#4caf50',
    '3 normal': '#3742fa',
    '4 high': '#ff4757',
    '5 very high': '#ff3838',
  };

  const editorModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link'],
      ['clean']
    ],
  };

  const editorFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'color', 'background',
    'link'
  ];

  const handleCloseTicket = (type) => {
    setCloseType(type);
    setCloseModalVisible(true);
    setCloseNote('');
    setCloseReason('');
  };

  const handleConfirmClose = async () => {
    if (!closeReason) {
      message.warning('Please select a reason for closing');
      return;
    }
    
    if (!closeNote.trim()) {
      message.warning('Please enter closing notes');
      return;
    }

    try {
      setLoading(true);
      
      const state = closeType === 'successful' ? 'closed successful' : 'closed unsuccessful';
      
      console.log('Closing ticket:', {
        ticketID,
        state,
        notes: closeNote,
        reason: closeReason
      });
      
      const response = await closeTicket(
        ticketID,
        state,
        closeNote,
        closeReason,
        {
          email: 'current.user@company.com',
          fullName: 'Current User'
        }
      );

      console.log('Close ticket response:', response);

      message.success({
        content: closeType === 'successful' 
          ? 'Ticket closed successfully' 
          : 'Ticket marked as closed unsuccessful',
        duration: 3
      });
      
      setCloseModalVisible(false);
      setCloseNote('');
      setCloseReason('');
      setCloseType('');
      
      setTimeout(() => {
        onClose();
      }, 1500);
      
    } catch (error) {
      console.error('Error closing ticket:', error);
      message.error('Failed to close ticket: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async () => {
    const textOnly = replyText.replace(/<[^>]*>/g, '').trim();
    
    if (!textOnly) {
      message.warning('Please enter a reply message');
      return;
    }

    try {
      setLoading(true);
      
      const ticketTitle = ticketData.Title || ticketData.title;
      
      console.log('Sending reply:', {
        ticketID,
        subject: `Re: ${ticketTitle}`,
        body: replyText
      });
      
      await addArticleToTicket(
        ticketID, 
        {
          subject: `Re: ${ticketTitle}`,
          body: replyText,
          contentType: 'text/html; charset=utf8',
          articleType: 'note-external',
          senderType: 'agent',
        },
        {
          email: 'current.user@company.com',
          fullName: 'Current User'
        }
      );

      message.success('Reply sent successfully');
      setReplyText('');
      setFileList([]);
      
      setArticlesLoaded(false);
      await loadArticles();
      
    } catch (error) {
      console.error('Error sending reply:', error);
      message.error('Failed to send reply. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const uploadProps = {
    fileList,
    beforeUpload: (file) => {
      const isLt10M = file.size / 1024 / 1024 < 10;
      if (!isLt10M) {
        message.error('File must be smaller than 10MB!');
        return false;
      }
      
      if (fileList.length >= 5) {
        message.warning('Maximum 5 files allowed');
        return false;
      }
      
      setFileList([...fileList, file]);
      return false;
    },
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
    },
  };

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    const senderMatch = conv.sender?.toLowerCase().includes(query);
    const timeMatch = conv.time?.toLowerCase().includes(query);
    const messageMatch = conv.message ? conv.message.toLowerCase().includes(query) : false;
    const subjectMatch = conv.subject ? conv.subject.toLowerCase().includes(query) : false;
    
    return senderMatch || timeMatch || messageMatch || subjectMatch;
  });

  const highlightText = (text, query) => {
    if (!text) return '';
    if (!query.trim()) return text;
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() 
        ? <mark key={index} style={{ backgroundColor: '#fff566', padding: '0 2px' }}>{part}</mark>
        : part
    );
  };

  const closeReasons = {
    successful: [
      'Issue Resolved - Fixed by Agent',
      'Issue Resolved - Customer Fixed Themselves',
      'Issue Resolved - Workaround Provided',
      'Issue Resolved - Software Update',
      'Issue Resolved - Configuration Change',
      'Question Answered Successfully',
      'Request Completed',
      'Problem Solved',
    ],
    unsuccessful: [
      'Customer Not Responding',
      'Customer Request - Close Ticket',
      'Duplicate Ticket',
      'Cannot Reproduce Issue',
      'Not a Bug - Working as Designed',
      'Out of Scope',
      'Insufficient Information Provided',
      'Third-Party Issue',
      'Hardware Limitation',
      'Customer Cancelled Request',
    ]
  };

  const closeMenu = (
    <Menu
      onClick={({ key }) => handleCloseTicket(key)}
      items={[
        {
          key: 'successful',
          icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
          label: 'Close Successfully',
        },
        {
          key: 'unsuccessful',
          icon: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />,
          label: 'Close Unsuccessfully',
        },
      ]}
    />
  );

  const getFileIcon = (contentType) => {
    if (!contentType) return <FileOutlined />;
    
    if (contentType.includes('image')) return '🖼️';
    if (contentType.includes('pdf')) return '📄';
    if (contentType.includes('word') || contentType.includes('document')) return '📝';
    if (contentType.includes('excel') || contentType.includes('spreadsheet')) return '📊';
    if (contentType.includes('zip') || contentType.includes('rar')) return '📦';
    if (contentType.includes('video')) return '🎥';
    if (contentType.includes('audio')) return '🎵';
    
    return '📎';
  };

  const ticketNumber = ticketData.TicketNumber || ticketData.ticket;
  const ticketTitle = ticketData.Title || ticketData.title;
  const ticketState = ticketData.State || ticketData.state;
  const ticketQueue = ticketData.Queue || ticketData.queue;
  const ticketType = ticketData.Type || ticketData.type;
  const ticketPriority = ticketData.Priority || ticketData.priority;
  const ticketCreated = ticketData.Created || ticketData.created;
  const ticketCustomer = ticketData.CustomerID || ticketData.customer || ticketData.CustomerUserID;

  return (
    <div style={{ 
      backgroundColor: '#f5f5f5', 
      minHeight: '100vh',
      padding: '20px 40px'
    }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <h1 style={{ 
          fontSize: '24px', 
          fontWeight: 600,
          color: '#333',
          margin: 0
        }}>
          Ticket #{ticketNumber}
        </h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button 
            icon={<ArrowLeftOutlined />}
            onClick={onClose}
            style={{ 
              borderRadius: '4px',
              height: '40px',
              padding: '0 20px'
            }}
          >
            Back to list
          </Button>
          <Dropdown overlay={closeMenu} trigger={['click']}>
            <Button 
              danger
              style={{ 
                borderRadius: '4px',
                height: '40px',
                padding: '0 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              Close Ticket <DownOutlined />
            </Button>
          </Dropdown>
        </div>
      </div>

      {/* Ticket Info Bar */}
      <div style={{ 
        backgroundColor: '#fff',
        borderRadius: '8px',
        padding: '20px 24px',
        marginBottom: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '24px',
          marginBottom: '20px',
          paddingBottom: '20px',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 500 }}>
              Subject
            </div>
            <div style={{ fontSize: '14px', color: '#333', fontWeight: 600 }}>
              {ticketTitle}
            </div>
          </div>
          
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 500 }}>
              Status
            </div>
            <Tag color={statusColors[ticketState?.toLowerCase()] || '#1890ff'} style={{ fontSize: '12px', padding: '2px 12px', borderRadius: '4px', border: 'none', fontWeight: 600 }}>
              {ticketState}
            </Tag>
          </div>
          
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 500 }}>
              Queue
            </div>
            <Tag color="blue" style={{ fontSize: '12px', padding: '2px 12px', borderRadius: '4px' }}>
              {ticketQueue}
            </Tag>
          </div>
          
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 500 }}>
              Ticket Type
            </div>
            <Tag color="purple" style={{ fontSize: '12px', padding: '2px 12px', borderRadius: '4px' }}>
              {ticketType}
            </Tag>
          </div>
          
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 500 }}>
              Priority
            </div>
            <Tag color={priorityColors[ticketPriority?.toLowerCase()]} style={{ fontSize: '12px', padding: '2px 12px', borderRadius: '4px', border: 'none', fontWeight: 600 }}>
              {ticketPriority}
            </Tag>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 500 }}>
              Created On
            </div>
            <div style={{ fontSize: '14px', color: '#333', fontWeight: 600 }}>
              {ticketCreated || 'N/A'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 500 }}>
              Created By
            </div>
            <div style={{ fontSize: '14px', color: '#333', fontWeight: 600 }}>
              {ticketCustomer || 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', gap: '20px' }}>
        {/* Conversation Section */}
        <div style={{ flex: 1 }}>
          <div style={{ 
            backgroundColor: '#fff',
            borderRadius: '8px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            maxHeight: '600px',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              flexShrink: 0
            }}>
              <h2 style={{ 
                fontSize: '18px',
                fontWeight: 600,
                color: '#333',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                Conversation 
                {loadingArticles && (
                  <Spin 
                    indicator={<LoadingOutlined style={{ fontSize: 16 }} spin />} 
                    size="small"
                  />
                )}
                {loadingHistory && !loadingArticles && (
                  <span style={{ fontSize: '12px', color: '#999', fontWeight: 'normal' }}>
                    (Loading history...)
                  </span>
                )}
              </h2>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                {loadError && (
                  <Button 
                    icon={<ReloadOutlined />}
                    onClick={handleRetry}
                    size="small"
                  >
                    Retry
                  </Button>
                )}
                <Search
                  placeholder="Search conversations..."
                  allowClear
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: 300 }}
                  prefix={<SearchOutlined style={{ color: '#999' }} />}
                />
              </div>
            </div>

            {loadError && (
              <Alert
                message="Loading Error"
                description={loadError}
                type="error"
                showIcon
                closable
                onClose={() => setLoadError(null)}
                style={{ marginBottom: '16px', flexShrink: 0 }}
              />
            )}

            {searchQuery && (
              <div style={{
                padding: '8px 12px',
                backgroundColor: '#e6f7ff',
                border: '1px solid #91d5ff',
                borderRadius: '4px',
                marginBottom: '16px',
                fontSize: '13px',
                color: '#0050b3',
                flexShrink: 0
              }}>
                Found {filteredConversations.length} result{filteredConversations.length !== 1 ? 's' : ''} for "{searchQuery}"
              </div>
            )}

            {searchQuery && filteredConversations.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: '#999'
              }}>
                <SearchOutlined style={{ fontSize: '48px', marginBottom: '16px', color: '#d9d9d9' }} />
                <p style={{ fontSize: '16px', marginBottom: '8px', color: '#666' }}>No results found</p>
                <p style={{ fontSize: '14px', color: '#999' }}>Try adjusting your search terms</p>
              </div>
            )}

            {!loadingArticles && filteredConversations.length > 0 && (
              <div style={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                paddingRight: '8px'
              }}>
                {filteredConversations.map((conv) => (
                  <div 
                    key={conv.id}
                    style={{ 
                      marginBottom: '20px',
                      paddingBottom: '20px',
                      borderBottom: conv.id !== filteredConversations[filteredConversations.length - 1].id ? '1px solid #f0f0f0' : 'none'
                    }}
                  >
                    <div style={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '12px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: 
                            conv.type === 'system' ? '#1890ff' : 
                            conv.type === 'agent' ? '#52c41a' : 
                            conv.type === 'customer' ? '#722ed1' :
                            conv.type === 'note' ? '#fa8c16' : '#1890ff',
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 600,
                          fontSize: '14px',
                          flexShrink: 0
                        }}>
                          {conv.avatar}
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: '#333' }}>
                            {highlightText(conv.sender, searchQuery)}
                          </div>
                          {conv.subject && !conv.isSystemEvent && (
                            <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                              {highlightText(conv.subject, searchQuery)}
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#999', flexShrink: 0, marginLeft: '12px', textAlign: 'right' }}>
                        {highlightText(conv.time, searchQuery)}
                        {conv.senderType && (
                          <div style={{ fontSize: '10px', color: '#bbb', marginTop: '2px' }}>
                            {conv.senderType}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {conv.isSystemEvent && (
                      <div style={{ 
                        fontSize: '13px',
                        color: '#666',
                        fontStyle: 'italic',
                        marginLeft: '44px',
                        padding: '8px 12px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '4px',
                        borderLeft: '3px solid #1890ff'
                      }}>
                        {conv.historyType && (
                          <span style={{ fontSize: '11px', color: '#999', marginRight: '8px' }}>
                            [{conv.historyType}]
                          </span>
                        )}
                        {highlightText(conv.message, searchQuery)}
                      </div>
                    )}
                    
                    {!conv.isSystemEvent && conv.message && (
                      <div style={{ 
                        fontSize: '14px',
                        color: '#666',
                        lineHeight: '1.6',
                        whiteSpace: 'pre-wrap',
                        marginLeft: '44px',
                        wordBreak: 'break-word',
                        backgroundColor: conv.type === 'note' ? '#fffbe6' : 'transparent',
                        border: conv.type === 'note' ? '1px solid #ffe58f' : 'none',
                        borderRadius: conv.type === 'note' ? '4px' : '0',
                        padding: conv.type === 'note' ? '12px 16px' : '0'
                      }}>
                        {conv.type === 'note' && '📝 '}
                        {highlightText(conv.message, searchQuery)}
                      </div>
                    )}
                    
                    {/* ENHANCED Attachments Display */}
                    {conv.attachments && conv.attachments.length > 0 && (
                      <div style={{
                        marginLeft: '44px',
                        marginTop: '12px',
                        padding: '12px',
                        backgroundColor: '#f9f9f9',
                        borderRadius: '6px',
                        border: '1px solid #e8e8e8'
                      }}>
                        <div style={{ 
                          fontSize: '12px', 
                          fontWeight: 600, 
                          color: '#666', 
                          marginBottom: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <PaperClipOutlined style={{ fontSize: '14px' }} /> 
                          Attachments ({conv.attachments.length})
                        </div>
                        {conv.attachments.map((attachment, idx) => (
                          <div 
                            key={attachment.id || idx} 
                            style={{
                              fontSize: '13px',
                              color: '#1890ff',
                              padding: '10px 12px',
                              borderRadius: '4px',
                              marginBottom: '6px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              backgroundColor: '#fff',
                              border: '1px solid #e0e0e0',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#f0f7ff';
                              e.currentTarget.style.borderColor = '#1890ff';
                              e.currentTarget.style.transform = 'translateX(2px)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#fff';
                              e.currentTarget.style.borderColor = '#e0e0e0';
                              e.currentTarget.style.transform = 'translateX(0)';
                            }}
                            onClick={() => handleAttachmentClick(attachment, conv)}
                          >
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '10px',
                              flex: 1,
                              overflow: 'hidden'
                            }}>
                              <span style={{ fontSize: '18px', flexShrink: 0 }}>
                                {getFileIcon(attachment.contentType)}
                              </span>
                              <div style={{ 
                                flex: 1, 
                                overflow: 'hidden' 
                              }}>
                                <div style={{ 
                                  fontWeight: 600,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  color: '#1890ff'
                                }}>
                                  {attachment.filename}
                                </div>
                                {attachment.contentType && (
                                  <div style={{ 
                                    fontSize: '11px', 
                                    color: '#999',
                                    marginTop: '2px'
                                  }}>
                                    {attachment.contentType}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div style={{ 
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              flexShrink: 0,
                              marginLeft: '12px'
                            }}>
                              <span style={{ 
                                fontSize: '11px', 
                                color: '#999'
                              }}>
                                {attachment.filesize}
                              </span>
                              <DownloadOutlined style={{ fontSize: '14px', color: '#1890ff' }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {loadingArticles && (
              <div style={{
                flex: 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '40px 20px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <Spin size="large" />
                  <p style={{ marginTop: '16px', color: '#666' }}>Loading conversation...</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reply Section - SCROLLABLE WITH FIXED BUTTON */}
        <div style={{ width: '450px', flexShrink: 0 }}>
          <div style={{ 
            backgroundColor: '#fff',
            borderRadius: '8px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '600px',
            overflow: 'hidden'
          }}>
            <h2 style={{ 
              fontSize: '18px',
              fontWeight: 600,
              color: '#333',
              marginBottom: '20px',
              marginTop: 0,
              flexShrink: 0
            }}>
              Reply
            </h2>

            <div style={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'hidden',
              paddingRight: '8px',
              marginBottom: '16px',
              minHeight: 0
            }}>
              <div style={{ 
                marginBottom: '20px',
                height: '280px',
                display: 'flex',
                flexDirection: 'column',
                flexShrink: 0
              }}>
                <ReactQuill
                  theme="snow"
                  value={replyText}
                  onChange={setReplyText}
                  modules={editorModules}
                  formats={editorFormats}
                  placeholder="Please enter a reply..."
                  style={{
                    height: '220px',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                />
              </div>

              <div style={{ marginTop: '10px' }}>
                <div style={{ 
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#333',
                  marginBottom: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>Attachments</span>
                  {fileList.length > 0 && (
                    <span style={{ fontSize: '12px', color: '#999' }}>
                      {fileList.length} file{fileList.length !== 1 ? 's' : ''} selected
                    </span>
                  )}
                </div>
                
                <Upload 
                  {...uploadProps} 
                  style={{ width: '100%', display: 'block' }}
                  maxCount={5}
                >
                  <div style={{
                    border: '2px dashed #d9d9d9',
                    borderRadius: '4px',
                    padding: '24px 16px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    backgroundColor: '#fafafa',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#1890ff';
                    e.currentTarget.style.backgroundColor = '#f0f7ff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#d9d9d9';
                    e.currentTarget.style.backgroundColor = '#fafafa';
                  }}
                  >
                    <UploadOutlined style={{ fontSize: '28px', color: '#999', marginBottom: '8px', display: 'block' }} />
                    <div style={{ fontSize: '13px', color: '#1890ff', marginBottom: '4px', fontWeight: 500 }}>
                      Click or drag to upload
                    </div>
                    <div style={{ fontSize: '11px', color: '#999' }}>
                      Max 5 files, 10MB each
                    </div>
                  </div>
                </Upload>
                
                {fileList.length > 0 && (
                  <div style={{ 
                    marginTop: '12px',
                    maxHeight: '180px',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    border: '1px solid #f0f0f0',
                    borderRadius: '4px',
                    padding: '8px'
                  }}>
                    {fileList.map((file, index) => (
                      <div key={index} style={{
                        padding: '10px 12px',
                        backgroundColor: '#f9f9f9',
                        borderRadius: '4px',
                        marginBottom: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: '1px solid #e8e8e8'
                      }}>
                        <div style={{ flex: 1, marginRight: '12px', overflow: 'hidden' }}>
                          <div style={{ 
                            fontSize: '13px', 
                            color: '#333',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 500
                          }}>
                            📎 {file.name}
                          </div>
                          <div style={{ fontSize: '11px', color: '#999', marginTop: '2px' }}>
                            {(file.size / 1024).toFixed(2)} KB
                          </div>
                        </div>
                        <Button
                          type="text"
                          danger
                          size="small"
                          onClick={() => {
                            const newFileList = fileList.filter((_, i) => i !== index);
                            setFileList(newFileList);
                          }}
                          style={{ 
                            fontSize: '12px',
                            padding: '2px 8px',
                            height: 'auto'
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div style={{
              flexShrink: 0,
              paddingTop: '16px',
              borderTop: '1px solid #f0f0f0'
            }}>
              <Button
                type="primary"
                block
                size="large"
                onClick={handleSendReply}
                loading={loading}
                disabled={loadingArticles}
                icon={loading ? <LoadingOutlined /> : null}
                style={{
                  backgroundColor: '#ffa726',
                  borderColor: '#ffa726',
                  height: '48px',
                  fontSize: '16px',
                  fontWeight: 600,
                  borderRadius: '4px',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {loading ? 'Sending...' : 'Send Reply'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Close Ticket Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {closeType === 'successful' ? (
              <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '24px' }} />
            ) : (
              <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: '24px' }} />
            )}
            <div>
              <div style={{ fontSize: '18px', fontWeight: 600, color: '#333' }}>
                {closeType === 'successful' 
                  ? 'Close Ticket Successfully' 
                  : 'Close Ticket Unsuccessfully'}
              </div>
              <div style={{ fontSize: '13px', fontWeight: 'normal', color: '#666', marginTop: '4px' }}>
                Ticket #{ticketNumber}
              </div>
            </div>
          </div>
        }
        open={closeModalVisible}
        onOk={handleConfirmClose}
        onCancel={() => {
          setCloseModalVisible(false);
          setCloseNote('');
          setCloseReason('');
        }}
        okText="Close Ticket"
        cancelText="Cancel"
        confirmLoading={loading}
        width={650}
        okButtonProps={{
          danger: closeType === 'unsuccessful',
          size: 'large',
          style: {
            height: '40px',
            minWidth: '120px',
            fontWeight: 600,
            ...(closeType === 'successful' 
              ? { backgroundColor: '#52c41a', borderColor: '#52c41a', color: '#fff' } 
              : {})
          }
        }}
        cancelButtonProps={{
          size: 'large',
          style: {
            height: '40px',
            minWidth: '100px'
          }
        }}
      >
        <div style={{ padding: '24px 0' }}>
          <Alert
            message={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <InfoCircleOutlined />
                <span>
                  This will change the ticket state to{' '}
                  <strong style={{ color: closeType === 'successful' ? '#52c41a' : '#ff4d4f' }}>
                    "Closed {closeType === 'successful' ? 'Successful' : 'Unsuccessful'}"
                  </strong>
                </span>
              </div>
            }
            type={closeType === 'successful' ? 'success' : 'warning'}
            showIcon={false}
            style={{ marginBottom: '24px' }}
          />

          <div style={{ marginBottom: '24px' }}>
            <div style={{ 
              fontSize: '14px',
              fontWeight: 600,
              marginBottom: '12px',
              color: '#333',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              Reason for Closing <span style={{ color: '#ff4d4f', fontSize: '16px' }}>*</span>
            </div>
            <Select
              value={closeReason}
              onChange={setCloseReason}
              placeholder="Select a reason"
              style={{ width: '100%' }}
              size="large"
              showSearch
              optionFilterProp="children"
            >
              {(closeType === 'successful' ? closeReasons.successful : closeReasons.unsuccessful).map(reason => (
                <Option key={reason} value={reason}>
                  {reason}
                </Option>
              ))}
            </Select>
            <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
              Choose the reason that best describes why this ticket is being closed
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <div style={{ 
              fontSize: '14px',
              fontWeight: 600,
              marginBottom: '12px',
              color: '#333',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              Closing Notes <span style={{ color: '#ff4d4f', fontSize: '16px' }}>*</span>
            </div>
            <TextArea
              value={closeNote}
              onChange={(e) => setCloseNote(e.target.value)}
              placeholder={
                closeType === 'successful' 
                  ? 'Please provide details about how the issue was resolved...\n\nExample:\n- What was the root cause?\n- What actions were taken?\n- Any recommendations for the customer?'
                  : 'Please explain why the ticket could not be resolved...\n\nExample:\n- What was attempted?\n- Why couldn\'t it be resolved?\n- Any next steps or alternatives?'
              }
              rows={8}
              style={{ 
                fontSize: '14px', 
                color: '#333',
                fontFamily: 'inherit'
              }}
              maxLength={2000}
              showCount
            />
            <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
              This note will be added as an internal article and will be visible to agents
            </div>
          </div>

          <div style={{
            padding: '16px',
            backgroundColor: closeType === 'successful' ? '#f6ffed' : '#fff2f0',
            border: `1px solid ${closeType === 'successful' ? '#b7eb8f' : '#ffccc7'}`,
            borderRadius: '8px',
            fontSize: '13px',
            color: '#666'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '8px', color: '#333', fontSize: '14px' }}>
              Summary:
            </div>
            <ul style={{ margin: '0', paddingLeft: '20px' }}>
              <li>An internal note will be added with your closing reason and notes</li>
              <li>The ticket state will be changed to <strong style={{ color: closeType === 'successful' ? '#52c41a' : '#ff4d4f' }}>
                "Closed {closeType === 'successful' ? 'Successful' : 'Unsuccessful'}"
              </strong></li>
              <li>The customer will be notified via email (if notifications are enabled)</li>
              <li>The ticket will no longer appear in open ticket queues</li>
            </ul>
          </div>
        </div>
      </Modal>

      {/* Custom styles */}
      <style>{`
        .ql-toolbar.ql-snow {
          border: 1px solid #d9d9d9;
          border-radius: 4px 4px 0 0;
          background-color: #fafafa;
          flex-shrink: 0;
        }

        .ql-container.ql-snow {
          border: 1px solid #d9d9d9;
          border-radius: 0 0 4px 4px;
          font-size: 14px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
          color: #333;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .ql-editor {
          min-height: 160px;
          max-height: 160px;
          overflow-y: auto;
          color: #333;
          flex: 1;
        }

        .ql-editor.ql-blank::before {
          color: #bfbfbf;
          font-style: normal;
        }

        .ql-editor p,
        .ql-editor h1,
        .ql-editor h2,
        .ql-editor h3,
        .ql-editor h4,
        .ql-editor h5,
        .ql-editor h6,
        .ql-editor li,
        .ql-editor span,
        .ql-editor div {
          color: #333;
        }

        div[style*="overflowY: auto"]::-webkit-scrollbar {
          width: 6px;
        }
        
        div[style*="overflowY: auto"]::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }
        
        div[style*="overflowY: auto"]::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }
        
        div[style*="overflowY: auto"]::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }

        mark {
          background-color: #fff566;
          padding: 0 2px;
        }

        .ant-select-dropdown {
          color: #333;
        }

        .ant-select-item {
          color: #333 !important;
        }

        .ant-select-item-option-content {
          color: #333 !important;
        }

        .ant-input,
        .ant-input-affix-wrapper input,
        .ant-select-selection-item {
          color: #333 !important;
        }

        textarea.ant-input {
          color: #333 !important;
        }

        .ant-modal-body::-webkit-scrollbar {
          width: 6px;
        }
        
        .ant-modal-body::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }
        
        .ant-modal-body::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }
        
        .ant-modal-body::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </div>
  );
};

export default memo(TicketDetail);