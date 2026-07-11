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
