// The URL of the Google Apps Script Web App
// The user will replace this with their actual deployed URL
export const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbydx7ymVotrefqrURRDN7TFD2-nDb0VI7w7FsUfl-abdyAiQ6FXcbDKP8HTsEaGeXXp/exec';

export interface ApiBaseResponse {
  success: boolean;
  message?: string;
}

export interface LoginResponse extends ApiBaseResponse {
  user?: {
    username: string;
  };
}

export interface OrderDataResponse extends ApiBaseResponse {
  orders?: any[];
}

/**
 * Make a POST request to the Google Apps Script endpoint
 */
async function fetchScript(action: string, payload: any = {}): Promise<any> {
  if (SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
    // For development before the script is ready, we will mock the responses
    console.warn('API URL is not set. Using mock responses.');
    return mockBackend(action, payload);
  }

  try {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify({ action, ...payload }),
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    return { success: false, message: 'Network error. Please try again.' };
  }
}

// --- API Functions ---

export async function login(username: string, password: string): Promise<LoginResponse> {
  return fetchScript('login', { username, password });
}

export async function submitOrder(orderData: any, username: string, paymentMethod: string): Promise<ApiBaseResponse> {
  return fetchScript('submitOrder', { orderData, username, paymentMethod });
}

export async function getPastOrders(username: string): Promise<OrderDataResponse> {
  return fetchScript('getOrders', { username });
}

// --- Mock Backend (Until User Deploys Google Script) ---
const mockBackend = async (action: string, payload: any): Promise<any> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (action === 'login') {
        if (payload.username && payload.password) {
          resolve({ success: true, user: { username: payload.username } });
        } else {
          resolve({ success: false, message: 'Invalid credentials.' });
        }
      } 
      else if (action === 'submitOrder') {
        resolve({ success: true, message: 'Order submitted to mock backend.' });
      } 
      else if (action === 'getOrders') {
        resolve({
          success: true,
          orders: [
            { id: 'ORD-1234', date: new Date().toLocaleDateString(), type: 'Oyster Mushroom', quantity: '500 gm', packets: 2, total: 220 },
            { id: 'ORD-1235', date: new Date().toLocaleDateString(), type: 'Button Mushroom', quantity: '200 gm', packets: 1, total: 75 }
          ]
        });
      }
    }, 1500); // simulate network delay
  });
};
