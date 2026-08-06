import { auth } from './firebase';

export const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'micursoaldia';
export const LOCATION = process.env.NEXT_PUBLIC_FIREBASE_LOCATION || 'us-central1';
export const SERVICE_ID = process.env.NEXT_PUBLIC_FIREBASE_SERVICE_ID || 'micursoaldiasqlconnect';
export const CONNECTOR_ID = 'schooladmin';

function getBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost' && process.env.NEXT_PUBLIC_USE_EMULATOR === 'true') {
    return `http://localhost:50001/v1alpha/projects/${PROJECT_ID}/locations/${LOCATION}/services/${SERVICE_ID}/connectors/${CONNECTOR_ID}`;
  }
  return `https://dataconnect.googleapis.com/v1alpha/projects/${PROJECT_ID}/locations/${LOCATION}/services/${SERVICE_ID}/connectors/${CONNECTOR_ID}`;
}

export interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string; extensions?: Record<string, unknown> }>;
}

export async function executeDataConnectQuery<T>(
  operationName: string,
  variables: Record<string, unknown> = {},
  customAuthHeaders: Record<string, string> = {}
): Promise<GraphQLResponse<T>> {
  try {
    const url = `${getBaseUrl()}:executeQuery`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customAuthHeaders,
    };

    if (auth.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken();
        headers['X-Firebase-Auth-Token'] = idToken;
        headers['Authorization'] = `Bearer ${idToken}`;
      } catch (err) {
        console.warn('Could not get Firebase Auth Token:', err);
      }
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: `projects/${PROJECT_ID}/locations/${LOCATION}/services/${SERVICE_ID}/connectors/${CONNECTOR_ID}`,
        operationName,
        variables,
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        errors: [{ message: `HTTP Error ${response.status}: ${errorText}` }],
      };
    }

    const json = await response.json();
    return json as GraphQLResponse<T>;
  } catch (error) {
    return {
      errors: [{ message: error instanceof Error ? error.message : 'Error de conexión con Firebase DataConnect' }],
    };
  }
}

export async function executeDataConnectMutation<T>(
  operationName: string,
  variables: Record<string, unknown> = {},
  customAuthHeaders: Record<string, string> = {}
): Promise<GraphQLResponse<T>> {
  try {
    const url = `${getBaseUrl()}:executeMutation`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customAuthHeaders,
    };

    if (auth.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken();
        headers['X-Firebase-Auth-Token'] = idToken;
        headers['Authorization'] = `Bearer ${idToken}`;
      } catch (err) {
        console.warn('Could not get Firebase Auth Token:', err);
      }
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: `projects/${PROJECT_ID}/locations/${LOCATION}/services/${SERVICE_ID}/connectors/${CONNECTOR_ID}`,
        operationName,
        variables,
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        errors: [{ message: `HTTP Error ${response.status}: ${errorText}` }],
      };
    }

    const json = await response.json();
    return json as GraphQLResponse<T>;
  } catch (error) {
    return {
      errors: [{ message: error instanceof Error ? error.message : 'Error al ejecutar mutación DataConnect' }],
    };
  }
}
