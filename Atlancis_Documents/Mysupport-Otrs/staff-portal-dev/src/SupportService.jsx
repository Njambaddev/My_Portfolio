import { ZNUNY_CONFIG } from "./config/MysupportConfig";

// Helper function to create authorization header
const getAuthHeader = () => {
  const credentials = btoa(`${ZNUNY_CONFIG.auth.username}:${ZNUNY_CONFIG.auth.password}`);
  return `Basic ${credentials}`;
};

// Helper function to make API requests with timeout
const apiRequest = async (endpoint, body = {}, timeout = 30000) => {
  try {
    const url = `${ZNUNY_CONFIG.baseURL}/${endpoint}`;
    
    console.log('API Request:', {
      url,
      method: 'POST',
      endpoint
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...ZNUNY_CONFIG.headers,
        'Authorization': getAuthHeader(),
      },
      body: JSON.stringify({
        UserLogin: ZNUNY_CONFIG.credentials.userLogin,
        Password: ZNUNY_CONFIG.credentials.password,
        ...body,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(`API Response (${endpoint}):`, 'Success');
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      console.error(`API Timeout (${endpoint}):`, 'Request took too long');
      throw new Error('Request timeout - please try again');
    }
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
};

// 1. Create a new ticket
export const createTicket = async (ticketData) => {
  return apiRequest('TicketCreate', {
    Ticket: {
      Title: ticketData.title,
      Queue: ticketData.queue,
      Lock: 'unlock',
      Priority: ticketData.priority || '3 normal',
      State: ticketData.state || 'new',
      CustomerUser: ticketData.customerUser,
      Type: ticketData.type || 'Incident',
    },
    Article: {
      Subject: ticketData.subject || ticketData.title,
      Body: ticketData.body,
      ContentType: 'text/plain; charset=utf8',
    },
  });
};

// 2. Get ticket details (OPTIMIZED - minimal data)
export const getTicket = async (ticketID) => {
  const ticketIDs = Array.isArray(ticketID) ? ticketID : [ticketID];
  return apiRequest('TicketGet', {
    TicketID: ticketIDs,
    AllArticles: 0, // Don't fetch articles initially
    Attachments: 0, // Don't fetch attachments initially
    DynamicFields: 0, // Don't fetch dynamic fields
  }, 15000); // Shorter timeout for basic ticket data
};

// 3. Get ticket articles ONLY (OPTIMIZED - separate call)
export const getTicketArticles = async (ticketID) => {
  return apiRequest('TicketGet', {
    TicketID: ticketID,
    AllArticles: 1,
    Attachments: 1,
    DynamicFields: 0,
    Extended: 0, // Minimal extended data
  }, 45000); // Longer timeout for articles
};

// 4. Search for tickets (OPTIMIZED - limited results)
export const searchTickets = async (filters = {}, limit = 100) => {
  return apiRequest('TicketSearch', {
    ...filters,
    Limit: limit, // Limit results for performance
    SortBy: 'Age',
    OrderBy: 'Down',
  }, 20000);
};

// 5. Get ticket history (OPTIONAL - only when needed)
export const getTicketHistory = async (ticketID) => {
  return apiRequest('TicketHistoryGet', {
    TicketID: ticketID,
  }, 15000);
};

// 6. Update ticket
export const updateTicket = async (ticketID, updates) => {
  return apiRequest('TicketUpdate', {
    TicketID: ticketID,
    ...updates,
  });
};

// 7. Close ticket
export const closeTicket = async (ticketID, state, notes, reason) => {
  return apiRequest('TicketUpdate', {
    TicketID: ticketID,
    Ticket: {
      State: state,
    },
    Article: {
      Subject: `Ticket closed: ${reason}`,
      Body: `Closing Reason: ${reason}\n\nNotes:\n${notes}`,
      ContentType: 'text/plain; charset=utf8',
      ArticleType: 'note-internal',
      SenderType: 'agent',
      HistoryType: 'AddNote',
      HistoryComment: 'Ticket closed via API',
    },
  });
};

// 8. Add article/reply to ticket
export const addArticleToTicket = async (ticketID, articleData) => {
  return apiRequest('TicketUpdate', {
    TicketID: ticketID,
    Article: {
      Subject: articleData.subject,
      Body: articleData.body,
      ContentType: articleData.contentType || 'text/html; charset=utf8',
      ArticleType: articleData.articleType || 'note-external',
      SenderType: articleData.senderType || 'agent',
      HistoryType: 'AddNote',
      HistoryComment: 'Article added via API',
    },
  });
};

// Helper function to format ticket data from API response
export const formatTicketData = (ticket) => {
  return {
    key: ticket.TicketID,
    ticket: ticket.TicketNumber,
    ticketID: ticket.TicketID,
    TicketID: ticket.TicketID,
    TicketNumber: ticket.TicketNumber,
    title: ticket.Title,
    Title: ticket.Title,
    type: ticket.Type,
    Type: ticket.Type,
    queue: ticket.Queue,
    Queue: ticket.Queue,
    state: ticket.State,
    State: ticket.State,
    priority: ticket.Priority,
    Priority: ticket.Priority,
    customer: ticket.CustomerID,
    CustomerID: ticket.CustomerID,
    CustomerUserID: ticket.CustomerUserID,
    assignedAgent: ticket.Owner,
    Owner: ticket.Owner,
    created: ticket.Created,
    Created: ticket.Created,
    updated: ticket.Changed,
    Changed: ticket.Changed,
  };
};

export default {
  createTicket,
  getTicket,
  getTicketArticles,
  searchTickets,
  getTicketHistory,
  updateTicket,
  closeTicket,
  addArticleToTicket,
  formatTicketData,
};